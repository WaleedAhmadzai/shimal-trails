import { requireUser } from "@/lib/auth/session";
import { ok, route } from "@/lib/http";
import { deleteReview } from "@/lib/services/reviews";

type Context = { params: Promise<{ id: string }> };

/** DELETE /api/reviews/:id: the author, or an admin. */
export const DELETE = route(async (_request: Request, { params }: Context) => {
  const actor = await requireUser();
  const { id } = await params;
  await deleteReview(actor, id);
  return ok({ deleted: true });
});
