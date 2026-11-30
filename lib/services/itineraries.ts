import "server-only";
import type { Actor } from "@/lib/auth/session";
import { assertObjectId, badRequest, forbidden, notFound } from "@/lib/errors";
import { fromTier, toTier } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import type { ItineraryInput } from "@/lib/validation/schemas";
import type { StartCity, Tier } from "@/types";

export interface SavedItinerary {
  id: string;
  title: string;
  startDate: string;
  startCity: StartCity;
  travellers: number;
  tier: Tier;
  updatedAt: string;
  ownerId: string;
  stops: { slug: string; name: string; nights: number }[];
}

const withStops = {
  stops: {
    orderBy: { position: "asc" },
    select: { nights: true, destination: { select: { slug: true, name: true } } },
  },
} as const;

type Row = {
  id: string;
  title: string;
  startDate: string;
  startCity: string;
  travellers: number;
  tier: Parameters<typeof fromTier>[0];
  updatedAt: Date;
  userId: string;
  stops: { nights: number; destination: { slug: string; name: string } }[];
};

const toSaved = (row: Row): SavedItinerary => ({
  id: row.id,
  title: row.title,
  startDate: row.startDate,
  startCity: row.startCity as StartCity,
  travellers: row.travellers,
  tier: fromTier(row.tier),
  updatedAt: row.updatedAt.toISOString(),
  ownerId: row.userId,
  stops: row.stops.map((s) => ({ slug: s.destination.slug, name: s.destination.name, nights: s.nights })),
});

/** A user's own itineraries, newest first. */
export async function listItineraries(actor: Actor): Promise<SavedItinerary[]> {
  const rows = await prisma.itinerary.findMany({
    where: { userId: actor.id },
    include: withStops,
    orderBy: { updatedAt: "desc" },
  });
  return rows.map(toSaved);
}

/**
 * Ownership check: only the owner (or an admin) can read an itinerary.
 * Someone else's id gives the same 404 as an id that does not exist, so
 * the response does not reveal which ids are real.
 */
export async function getItinerary(actor: Actor, id: string): Promise<SavedItinerary> {
  assertObjectId(id, "Itinerary");
  const row = await prisma.itinerary.findUnique({ where: { id }, include: withStops });
  if (!row || (row.userId !== actor.id && actor.role !== "ADMIN")) throw notFound("Itinerary");
  return toSaved(row);
}

async function stopRows(input: ItineraryInput) {
  const slugs = input.stops.map((s) => s.slug);
  if (new Set(slugs).size !== slugs.length) throw badRequest("A destination can only appear once in an itinerary.");
  const found = await prisma.destination.findMany({
    where: { slug: { in: slugs }, published: true },
    select: { id: true, slug: true },
  });
  const idBySlug = new Map(found.map((d) => [d.slug, d.id]));
  return input.stops.map((stop, position) => {
    const destinationId = idBySlug.get(stop.slug);
    if (!destinationId) throw badRequest(`Unknown destination: ${stop.slug}.`);
    return { destinationId, nights: stop.nights, position };
  });
}

export async function createItinerary(actor: Actor, input: ItineraryInput): Promise<SavedItinerary> {
  const stops = await stopRows(input);
  const row = await prisma.itinerary.create({
    data: {
      title: input.title,
      startDate: input.startDate,
      startCity: input.startCity,
      travellers: input.travellers,
      tier: toTier(input.tier),
      userId: actor.id,
      stops: { create: stops },
    },
    include: withStops,
  });
  return toSaved(row);
}

/** Only the owner can change an itinerary; admins can read but not edit. */
export async function updateItinerary(actor: Actor, id: string, input: ItineraryInput): Promise<SavedItinerary> {
  assertObjectId(id, "Itinerary");
  const existing = await prisma.itinerary.findUnique({ where: { id }, select: { userId: true } });
  if (!existing) throw notFound("Itinerary");
  if (existing.userId !== actor.id) throw actor.role === "ADMIN" ? forbidden("Admins cannot edit a traveller's itinerary.") : notFound("Itinerary");
  const stops = await stopRows(input);
  const [, row] = await prisma.$transaction([
    prisma.itineraryStop.deleteMany({ where: { itineraryId: id } }),
    prisma.itinerary.update({
      where: { id },
      data: {
        title: input.title,
        startDate: input.startDate,
        startCity: input.startCity,
        travellers: input.travellers,
        tier: toTier(input.tier),
        stops: { create: stops },
      },
      include: withStops,
    }),
  ]);
  return toSaved(row);
}

export async function deleteItinerary(actor: Actor, id: string): Promise<void> {
  assertObjectId(id, "Itinerary");
  const existing = await prisma.itinerary.findUnique({ where: { id }, select: { userId: true } });
  if (!existing || (existing.userId !== actor.id && actor.role !== "ADMIN")) throw notFound("Itinerary");
  await prisma.itinerary.delete({ where: { id } });
}
