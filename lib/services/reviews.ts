import "server-only";
import type { Actor } from "@/lib/auth/session";
import { assertObjectId, notFound } from "@/lib/errors";
import { prisma } from "@/lib/prisma";

export interface ReviewView {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  userId: string;
  userName: string;
  destinationId: string;
  destinationName?: string;
  destinationSlug?: string;
}

const select = {
  id: true,
  rating: true,
  comment: true,
  createdAt: true,
  userId: true,
  destinationId: true,
  user: { select: { name: true } },
  destination: { select: { name: true, slug: true } },
} as const;

type Row = {
  id: string;
  rating: number;
  comment: string;
  createdAt: Date;
  userId: string;
  destinationId: string;
  user: { name: string };
  destination: { name: string; slug: string };
};

const toView = (r: Row): ReviewView => ({
  id: r.id,
  rating: r.rating,
  comment: r.comment,
  createdAt: r.createdAt.toISOString(),
  userId: r.userId,
  userName: r.user.name,
  destinationId: r.destinationId,
  destinationName: r.destination.name,
  destinationSlug: r.destination.slug,
});

export async function listReviews(destinationId: string): Promise<ReviewView[]> {
  assertObjectId(destinationId, "Destination");
  const rows = await prisma.review.findMany({ where: { destinationId }, select, orderBy: { createdAt: "desc" }, take: 50 });
  return rows.map(toView);
}

export async function listAllReviews(): Promise<ReviewView[]> {
  const rows = await prisma.review.findMany({ select, orderBy: { createdAt: "desc" }, take: 200 });
  return rows.map(toView);
}

export async function listReviewsByUser(userId: string): Promise<ReviewView[]> {
  const rows = await prisma.review.findMany({ where: { userId }, select, orderBy: { createdAt: "desc" } });
  return rows.map(toView);
}

/** One review per traveller per destination: posting again updates it. */
export async function saveReview(actor: Actor, destinationId: string, input: { rating: number; comment: string }): Promise<ReviewView> {
  assertObjectId(destinationId, "Destination");
  const destination = await prisma.destination.findFirst({ where: { id: destinationId, published: true }, select: { id: true } });
  if (!destination) throw notFound("Destination");
  const row = await prisma.review.upsert({
    where: { userId_destinationId: { userId: actor.id, destinationId } },
    update: { rating: input.rating, comment: input.comment },
    create: { rating: input.rating, comment: input.comment, userId: actor.id, destinationId },
    select,
  });
  return toView(row);
}

/** The author can delete their own review; admins can delete any. */
export async function deleteReview(actor: Actor, id: string): Promise<{ destinationSlug: string }> {
  assertObjectId(id, "Review");
  const review = await prisma.review.findUnique({ where: { id }, select: { userId: true, destination: { select: { slug: true } } } });
  if (!review || (review.userId !== actor.id && actor.role !== "ADMIN")) throw notFound("Review");
  await prisma.review.delete({ where: { id } });
  return { destinationSlug: review.destination.slug };
}

export async function ratingSummary(destinationId: string) {
  const result = await prisma.review.aggregate({ where: { destinationId }, _avg: { rating: true }, _count: true });
  return { average: result._avg.rating ?? 0, count: result._count };
}
