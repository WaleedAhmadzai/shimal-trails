import { requireRole } from "@/lib/auth/session";
import { created, readJson, route } from "@/lib/http";
import { submitQuote } from "@/lib/services/trip-requests";
import { quoteSchema } from "@/lib/validation/schemas";

type Context = { params: Promise<{ id: string }> };

/** POST /api/trip-requests/:id/quotes: operators serving the request's region. */
export const POST = route(async (request: Request, { params }: Context) => {
  const actor = await requireRole("OPERATOR");
  const { id } = await params;
  const input = await readJson(request, quoteSchema);
  return created({ tripRequest: await submitQuote(actor, id, input) });
});
