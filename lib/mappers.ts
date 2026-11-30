import type { Destination as DbDestination, Difficulty as DbDifficulty, Region as DbRegion, Tier as DbTier } from "@prisma/client";
import type { CatalogDestination, Destination, Difficulty, Month, RegionId, Tier } from "@/types";

// The database stores enums in UPPER_CASE; URLs and the UI use kebab-case
// ids such as "gilgit-baltistan". These helpers convert between the two and
// turn database rows into the plain objects the pages use.

export const toRegion = (id: RegionId) => id.toUpperCase().replace(/-/g, "_") as DbRegion;
export const fromRegion = (region: DbRegion) => region.toLowerCase().replace(/_/g, "-") as RegionId;

export const toDifficulty = (d: Difficulty) => d.toUpperCase() as DbDifficulty;
export const fromDifficulty = (d: DbDifficulty) => d.toLowerCase() as Difficulty;

export const toTier = (t: Tier) => t.toUpperCase() as DbTier;
export const fromTier = (t: DbTier) => t.toLowerCase() as Tier;

type DestinationRow = DbDestination & { tags?: { name: string }[] };

export function toDestination(row: DestinationRow): Destination {
  return {
    id: row.id,
    published: row.published,
    slug: row.slug,
    name: row.name,
    aliases: row.aliases,
    region: fromRegion(row.region),
    nodeId: row.nodeId,
    coordinates: row.coordinates,
    altitudeM: row.altitudeM,
    difficulty: fromDifficulty(row.difficulty),
    familyFriendly: row.familyFriendly,
    tags: (row.tags ?? []).map((t) => t.name).sort(),
    bestMonths: row.bestMonths as Month[],
    openMonths: row.openMonths as Month[],
    closureNote: row.closureNote ?? undefined,
    recommendedNights: row.recommendedNights,
    costPerNightPkr: row.costPerNightPkr,
    network: row.network,
    summary: row.summary,
    description: row.description,
    highlights: row.highlights,
    thingsToDo: row.thingsToDo,
    tips: row.tips,
    permitNote: row.permitNote ?? undefined,
    photo: row.photo ?? undefined,
    sources: row.sources,
  };
}

export function toCatalog(d: Destination): CatalogDestination {
  return {
    id: d.id,
    slug: d.slug,
    name: d.name,
    aliases: d.aliases,
    region: d.region,
    nodeId: d.nodeId,
    altitudeM: d.altitudeM,
    bestMonths: d.bestMonths,
    openMonths: d.openMonths,
    closureNote: d.closureNote,
    recommendedNights: d.recommendedNights,
    costPerNightPkr: d.costPerNightPkr,
    photo: d.photo,
  };
}
