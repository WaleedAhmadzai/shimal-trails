import "server-only";
import { randomInt } from "node:crypto";
import type { Prisma, QuoteStatus } from "@prisma/client";
import { LIMITS } from "@/data/pricing";
import type { Actor } from "@/lib/auth/session";
import { getCatalog } from "@/lib/data/destinations";
import { assertObjectId, badRequest, conflict, forbidden, notFound } from "@/lib/errors";
import { daysUntil, makeCatalog, planTrip } from "@/lib/itinerary";
import { fromRegion, fromTier, toRegion, toTier } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import type { TripRequestInput } from "@/lib/validation/schemas";
import type { RegionId, StartCity, Tier, TripRequestStatus } from "@/types";

export interface QuoteView {
  id: string;
  pricePkr: number;
  message: string;
  status: QuoteStatus;
  createdAt: string;
  operatorId: string;
  operatorName: string;
  company: string | null;
}

export interface TripRequestView {
  id: string;
  reference: string;
  status: TripRequestStatus;
  fullName: string;
  /** Null when the viewer is an operator whose quote has not been accepted. */
  mobile: string | null;
  email: string | null;
  contactBy: string;
  pickupCity: string;
  notes: string | null;
  startDate: string;
  startCity: StartCity;
  travellers: number;
  tier: Tier;
  stops: { slug: string; name: string; nights: number }[];
  regions: RegionId[];
  days: number;
  estimatedTotalPkr: number;
  createdAt: string;
  ownerId: string;
  quotes: QuoteView[];
}

const include = {
  quotes: {
    orderBy: { createdAt: "asc" },
    include: { operator: { select: { name: true, company: true } } },
  },
} satisfies Prisma.TripRequestInclude;

type Row = Prisma.TripRequestGetPayload<{ include: typeof include }>;

const OPEN: TripRequestStatus[] = ["NEW", "QUOTED"];

/**
 * Shape a row for one viewer. Operators see only their own quote, and get
 * the traveller's phone and email only after the traveller accepts it.
 */
function toView(row: Row, actor: Actor): TripRequestView {
  const isOperator = actor.role === "OPERATOR";
  const quotes = isOperator ? row.quotes.filter((q) => q.operatorId === actor.id) : row.quotes;
  const canSeeContact = !isOperator || quotes.some((q) => q.status === "ACCEPTED");
  return {
    id: row.id,
    reference: row.reference,
    status: row.status,
    fullName: row.fullName,
    mobile: canSeeContact ? row.mobile : null,
    email: canSeeContact ? row.email : null,
    contactBy: row.contactBy,
    pickupCity: row.pickupCity,
    notes: row.notes,
    startDate: row.startDate,
    startCity: row.startCity as StartCity,
    travellers: row.travellers,
    tier: fromTier(row.tier),
    stops: row.stops,
    regions: row.regions.map(fromRegion),
    days: row.days,
    estimatedTotalPkr: row.estimatedTotalPkr,
    createdAt: row.createdAt.toISOString(),
    ownerId: row.userId,
    quotes: quotes.map((q) => ({
      id: q.id,
      pricePkr: q.pricePkr,
      message: q.message,
      status: q.status,
      createdAt: q.createdAt.toISOString(),
      operatorId: q.operatorId,
      operatorName: q.operator.name,
      company: q.operator.company,
    })),
  };
}

/** Which requests each role may see. */
function scopeFor(actor: Actor): Prisma.TripRequestWhereInput {
  if (actor.role === "ADMIN") return {};
  if (actor.role === "OPERATOR") {
    return {
      OR: [
        { status: { in: OPEN }, regions: { hasSome: actor.operatorRegions.map(toRegion) } },
        { quotes: { some: { operatorId: actor.id } } },
      ],
    };
  }
  return { userId: actor.id };
}

export async function listTripRequests(actor: Actor, filter: { status?: TripRequestStatus } = {}): Promise<TripRequestView[]> {
  const rows = await prisma.tripRequest.findMany({
    where: { AND: [scopeFor(actor), filter.status ? { status: filter.status } : {}] },
    include,
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return rows.map((row) => toView(row, actor));
}

/** 404 for anything outside the viewer's scope, so ids cannot be probed. */
export async function getTripRequest(actor: Actor, id: string): Promise<TripRequestView> {
  assertObjectId(id, "Trip request");
  const row = await prisma.tripRequest.findFirst({ where: { AND: [{ id }, scopeFor(actor)] }, include });
  if (!row) throw notFound("Trip request");
  return toView(row, actor);
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

async function newReference() {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 5; attempt++) {
    const reference = `ST-${year}-${randomInt(10_000, 100_000)}`;
    const taken = await prisma.tripRequest.findUnique({ where: { reference }, select: { id: true } });
    if (!taken) return reference;
  }
  throw new Error("Could not generate a unique reference");
}

/**
 * Create a request. The days, cost and regions are recalculated here from
 * the stops; numbers sent by the browser are never trusted.
 */
export async function createTripRequest(actor: Actor, input: TripRequestInput): Promise<TripRequestView> {
  const lead = daysUntil(input.trip.startDate, todayIso());
  if (lead < LIMITS.minNoticeDays) {
    throw badRequest("Some fields are invalid.", { startDate: `Trips need at least ${LIMITS.minNoticeDays} days' notice.` });
  }
  if (lead > 365) throw badRequest("Some fields are invalid.", { startDate: "Choose a date within the next 12 months." });

  const catalog = makeCatalog(await getCatalog());
  const unknown = input.trip.stops.find((s) => !catalog.has(s.slug));
  if (unknown) throw badRequest(`Unknown destination: ${unknown.slug}.`);
  const { plan, cost } = planTrip(input.trip, catalog);

  if (input.itineraryId) {
    const owned = await prisma.itinerary.findFirst({ where: { id: input.itineraryId, userId: actor.id }, select: { id: true } });
    if (!owned) throw badRequest("That saved itinerary does not exist.");
  }

  const row = await prisma.tripRequest.create({
    data: {
      reference: await newReference(),
      fullName: input.fullName,
      mobile: input.mobile,
      email: input.email,
      contactBy: input.contactBy,
      pickupCity: input.pickupCity,
      notes: input.notes || null,
      startDate: input.trip.startDate,
      startCity: input.trip.startCity,
      travellers: input.trip.travellers,
      tier: toTier(input.trip.tier),
      stops: plan.stops.map((s) => ({ slug: s.destination.slug, name: s.destination.name, nights: s.nights })),
      regions: [...new Set(plan.stops.map((s) => toRegion(s.destination.region)))],
      days: plan.days.length,
      estimatedTotalPkr: cost.total,
      userId: actor.id,
      itineraryId: input.itineraryId ?? null,
    },
    include,
  });
  return toView(row, actor);
}

/** The traveller withdraws their own open request. */
export async function cancelTripRequest(actor: Actor, id: string): Promise<TripRequestView> {
  assertObjectId(id, "Trip request");
  const existing = await prisma.tripRequest.findUnique({ where: { id }, select: { userId: true, status: true } });
  if (!existing || existing.userId !== actor.id) throw notFound("Trip request");
  if (!OPEN.includes(existing.status)) throw conflict("This request can no longer be cancelled.");
  const row = await prisma.tripRequest.update({ where: { id }, data: { status: "CANCELLED" }, include });
  return toView(row, actor);
}

export async function setTripRequestStatus(actor: Actor, id: string, status: TripRequestStatus): Promise<TripRequestView> {
  if (actor.role !== "ADMIN") throw forbidden("Only admins can change a request's status.");
  assertObjectId(id, "Trip request");
  const existing = await prisma.tripRequest.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw notFound("Trip request");
  const row = await prisma.tripRequest.update({ where: { id }, data: { status }, include });
  return toView(row, actor);
}

export async function deleteTripRequest(actor: Actor, id: string): Promise<void> {
  if (actor.role !== "ADMIN") throw forbidden("Only admins can delete requests.");
  assertObjectId(id, "Trip request");
  const existing = await prisma.tripRequest.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw notFound("Trip request");
  await prisma.tripRequest.delete({ where: { id } });
}

/** An operator sends (or updates) their quote for a request in their region. */
export async function submitQuote(actor: Actor, requestId: string, input: { pricePkr: number; message: string }): Promise<TripRequestView> {
  if (actor.role !== "OPERATOR") throw forbidden("Only tour operators can send quotes.");
  assertObjectId(requestId, "Trip request");
  const request = await prisma.tripRequest.findUnique({ where: { id: requestId }, select: { status: true, regions: true } });
  const serves = request?.regions.some((r) => actor.operatorRegions.includes(fromRegion(r)));
  if (!request || !serves) throw notFound("Trip request");
  if (!OPEN.includes(request.status)) throw conflict("This request is no longer open for quotes.");

  const [, row] = await prisma.$transaction([
    prisma.quote.upsert({
      where: { tripRequestId_operatorId: { tripRequestId: requestId, operatorId: actor.id } },
      update: { pricePkr: input.pricePkr, message: input.message, status: "PENDING" },
      create: { pricePkr: input.pricePkr, message: input.message, tripRequestId: requestId, operatorId: actor.id },
    }),
    prisma.tripRequest.update({ where: { id: requestId }, data: { status: "QUOTED" }, include }),
  ]);
  // Re-read so the view includes the new quote.
  return getTripRequest(actor, row.id);
}

/** The traveller accepts one quote; every other quote is declined. */
export async function acceptQuote(actor: Actor, requestId: string, quoteId: string): Promise<TripRequestView> {
  assertObjectId(requestId, "Trip request");
  assertObjectId(quoteId, "Quote");
  const request = await prisma.tripRequest.findUnique({
    where: { id: requestId },
    select: { userId: true, status: true, quotes: { select: { id: true, status: true } } },
  });
  if (!request || request.userId !== actor.id) throw notFound("Trip request");
  const quote = request.quotes.find((q) => q.id === quoteId);
  if (!quote) throw notFound("Quote");
  if (request.status !== "QUOTED" || quote.status !== "PENDING") throw conflict("This quote can no longer be accepted.");

  await prisma.$transaction([
    prisma.quote.updateMany({ where: { tripRequestId: requestId, id: { not: quoteId } }, data: { status: "REJECTED" } }),
    prisma.quote.update({ where: { id: quoteId }, data: { status: "ACCEPTED" } }),
    prisma.tripRequest.update({ where: { id: requestId }, data: { status: "ACCEPTED" } }),
  ]);
  return getTripRequest(actor, requestId);
}
