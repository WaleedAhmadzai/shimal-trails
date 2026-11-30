import "server-only";
import type { Actor } from "@/lib/auth/session";
import { notFound } from "@/lib/errors";
import { isObjectId } from "@/lib/errors";
import { prisma } from "@/lib/prisma";

/** Slugs of the destinations a user has saved. */
export async function listFavouriteSlugs(userId: string): Promise<string[]> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { favourites: { where: { published: true }, select: { slug: true } } },
  });
  return user?.favourites.map((d) => d.slug) ?? [];
}

/** Add or remove a favourite. Many-to-many: Prisma updates both sides. */
export async function setFavourite(actor: Actor, idOrSlug: string, favourite: boolean): Promise<{ slug: string; favourite: boolean }> {
  const destination = await prisma.destination.findFirst({
    where: { published: true, ...(isObjectId(idOrSlug) ? { id: idOrSlug } : { slug: idOrSlug }) },
    select: { id: true, slug: true },
  });
  if (!destination) throw notFound("Destination");
  await prisma.user.update({
    where: { id: actor.id },
    data: { favourites: favourite ? { connect: { id: destination.id } } : { disconnect: { id: destination.id } } },
  });
  return { slug: destination.slug, favourite };
}
