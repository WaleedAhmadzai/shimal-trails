import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { toCatalog, toDestination } from "@/lib/mappers";
import type { CatalogDestination, Destination } from "@/types";

// How Server Components read destinations: straight from the database.
// `cache` shares one query between the layout and the page in a request.

/** All published destinations, in a stable order. */
export const getDestinations = cache(async (): Promise<Destination[]> => {
  const rows = await prisma.destination.findMany({
    where: { published: true },
    include: { tags: { select: { name: true } } },
    orderBy: { createdAt: "asc" },
  });
  return rows.map(toDestination);
});

export const getDestinationBySlug = cache(async (slug: string): Promise<Destination | null> => {
  const row = await prisma.destination.findUnique({
    where: { slug },
    include: { tags: { select: { name: true } } },
  });
  return row && row.published ? toDestination(row) : null;
});

/** The slim list the itinerary builder needs in the browser. */
export const getCatalog = cache(async (): Promise<CatalogDestination[]> => {
  return (await getDestinations()).map(toCatalog);
});

export async function getDestinationsBySlugs(slugs: string[]): Promise<Destination[]> {
  const all = await getDestinations();
  return slugs.flatMap((slug) => all.find((d) => d.slug === slug) ?? []);
}
