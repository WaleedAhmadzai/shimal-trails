import "server-only";
import type { Prisma } from "@prisma/client";
import type { Actor } from "@/lib/auth/session";
import { assertObjectId, conflict, forbidden, isObjectId, notFound } from "@/lib/errors";
import { toDestination, toDifficulty, toRegion } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import type { DestinationInput } from "@/lib/validation/schemas";
import type { Destination, Difficulty, RegionId } from "@/types";

// Business rules for destinations. Both the Route Handlers and the Server
// Actions call these functions, so the permission checks live in one place.

const withTags = { tags: { select: { name: true } } } as const;

function assertAdmin(actor: Actor) {
  if (actor.role !== "ADMIN") throw forbidden("Only admins can manage destinations.");
}

export interface DestinationListQuery {
  q?: string;
  region?: RegionId;
  difficulty?: Difficulty;
  month?: number;
  page: number;
  limit: number;
  /** Admin lists include drafts. */
  includeUnpublished?: boolean;
}

export interface Page<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** Search, filter and paginate in the database. */
export async function listDestinations(query: DestinationListQuery): Promise<Page<Destination>> {
  const where: Prisma.DestinationWhereInput = {
    ...(query.includeUnpublished ? {} : { published: true }),
    ...(query.region ? { region: toRegion(query.region) } : {}),
    ...(query.difficulty ? { difficulty: toDifficulty(query.difficulty) } : {}),
    ...(query.month ? { bestMonths: { has: query.month } } : {}),
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q, mode: "insensitive" } },
            { summary: { contains: query.q, mode: "insensitive" } },
            { aliases: { has: query.q } },
          ],
        }
      : {}),
  };
  const [total, rows] = await Promise.all([
    prisma.destination.count({ where }),
    prisma.destination.findMany({
      where,
      include: withTags,
      orderBy: { name: "asc" },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
  ]);
  return {
    items: rows.map(toDestination),
    page: query.page,
    limit: query.limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / query.limit)),
  };
}

/** Look up by database id or by slug. Drafts are hidden from non-admins. */
export async function getDestination(idOrSlug: string, actor: Actor | null): Promise<Destination> {
  const row = await prisma.destination.findUnique({
    where: isObjectId(idOrSlug) ? { id: idOrSlug } : { slug: idOrSlug },
    include: withTags,
  });
  if (!row || (!row.published && actor?.role !== "ADMIN")) throw notFound("Destination");
  return toDestination(row);
}

async function tagIdsFor(names: string[]) {
  const unique = [...new Set(names.map((n) => n.toLowerCase()))];
  const tags = await Promise.all(
    unique.map((name) => prisma.tag.upsert({ where: { name }, update: {}, create: { name }, select: { id: true } })),
  );
  return tags.map((t) => ({ id: t.id }));
}

function toData(input: DestinationInput) {
  return {
    name: input.name,
    slug: input.slug,
    aliases: input.aliases,
    region: toRegion(input.region),
    nodeId: input.nodeId,
    coordinates: { lat: input.lat, lng: input.lng },
    altitudeM: input.altitudeM,
    difficulty: toDifficulty(input.difficulty),
    familyFriendly: input.familyFriendly,
    bestMonths: [...input.bestMonths].sort((a, b) => a - b),
    openMonths: [...input.openMonths].sort((a, b) => a - b),
    closureNote: input.closureNote || null,
    recommendedNights: input.recommendedNights,
    costPerNightPkr: { economy: input.costEconomy, standard: input.costStandard, premium: input.costPremium },
    network: input.network,
    summary: input.summary,
    description: input.description,
    highlights: input.highlights,
    thingsToDo: input.thingsToDo,
    tips: input.tips,
    permitNote: input.permitNote || null,
    sources: input.sources,
    published: input.published,
    photo: input.photoSrc
      ? {
          src: input.photoSrc,
          alt: input.photoAlt || `Photo of ${input.name}`,
          author: input.photoAuthor || "Shimal Trails",
          licence: input.photoLicence || "All rights reserved",
          sourceUrl: input.photoSourceUrl || "",
        }
      : null,
  };
}

async function assertSlugFree(slug: string, exceptId?: string) {
  const existing = await prisma.destination.findUnique({ where: { slug }, select: { id: true } });
  if (existing && existing.id !== exceptId) {
    throw conflict("Another destination already uses this URL name.", { slug: "This URL name is already taken." });
  }
}

export async function createDestination(actor: Actor, input: DestinationInput): Promise<Destination> {
  assertAdmin(actor);
  await assertSlugFree(input.slug);
  const row = await prisma.destination.create({
    data: { ...toData(input), tags: { connect: await tagIdsFor(input.tags) } },
    include: withTags,
  });
  return toDestination(row);
}

export async function updateDestination(actor: Actor, id: string, input: DestinationInput): Promise<Destination> {
  assertAdmin(actor);
  assertObjectId(id, "Destination");
  const existing = await prisma.destination.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw notFound("Destination");
  await assertSlugFree(input.slug, id);
  const row = await prisma.destination.update({
    where: { id },
    data: { ...toData(input), tags: { set: await tagIdsFor(input.tags) } },
    include: withTags,
  });
  return toDestination(row);
}

export async function deleteDestination(actor: Actor, id: string): Promise<void> {
  assertAdmin(actor);
  assertObjectId(id, "Destination");
  const existing = await prisma.destination.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw notFound("Destination");
  // Unlink the many-to-many sides first, then delete. Stops and reviews
  // are removed by the cascade rules in the schema.
  await prisma.$transaction([
    prisma.destination.update({ where: { id }, data: { tags: { set: [] }, favouritedBy: { set: [] } } }),
    prisma.destination.delete({ where: { id } }),
  ]);
}
