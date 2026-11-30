import { requireUser } from "@/lib/auth/session";
import { ok, route } from "@/lib/http";
import { acceptQuote } from "@/lib/services/trip-requests";

type Context = { params: Promise<{ id: string; quoteId: string }> };

/** POST /api/trip-requests/:id/quotes/:quoteId/accept: the request's owner. */
export const POST = route(async (_request: Request, { params }: Context) => {
  const actor = await requireUser();
  const { id, quoteId } = await params;
  return ok({ tripRequest: await acceptQuote(actor, id, quoteId) });
});
