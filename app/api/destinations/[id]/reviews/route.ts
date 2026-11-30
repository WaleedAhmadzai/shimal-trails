import { getCurrentUser, requireUser } from "@/lib/auth/session";
import { created, ok, readJson, route } from "@/lib/http";
import { getDestination } from "@/lib/services/destinations";
import { listReviews, saveReview } from "@/lib/services/reviews";
import { reviewSchema } from "@/lib/validation/schemas";

type Context = { params: Promise<{ id: string }> };

/** GET /api/destinations/:id/reviews: public. */
export const GET = route(async (_request: Request, { params }: Context) => {
  const { id } = await params;
  const destination = await getDestination(id, await getCurrentUser());
  return ok({ reviews: await listReviews(destination.id) });
});

/** POST /api/destinations/:id/reviews: any signed-in user; one review each. */
export const POST = route(async (request: Request, { params }: Context) => {
  const actor = await requireUser();
  const { id } = await params;
  const destination = await getDestination(id, actor);
  const input = await readJson(request, reviewSchema);
  return created({ review: await saveReview(actor, destination.id, input) });
});
