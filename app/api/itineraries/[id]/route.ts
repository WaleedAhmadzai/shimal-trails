import { requireUser } from "@/lib/auth/session";
import { ok, readJson, route } from "@/lib/http";
import { deleteItinerary, getItinerary, updateItinerary } from "@/lib/services/itineraries";
import { itinerarySchema } from "@/lib/validation/schemas";

type Context = { params: Promise<{ id: string }> };

/** GET /api/itineraries/:id: owner only (admins may read). Others get 404. */
export const GET = route(async (_request: Request, { params }: Context) => {
  const actor = await requireUser();
  const { id } = await params;
  return ok({ itinerary: await getItinerary(actor, id) });
});

/** PUT /api/itineraries/:id: owner only. */
export const PUT = route(async (request: Request, { params }: Context) => {
  const actor = await requireUser();
  const { id } = await params;
  const input = await readJson(request, itinerarySchema);
  return ok({ itinerary: await updateItinerary(actor, id, input) });
});

/** DELETE /api/itineraries/:id: owner (or admin). */
export const DELETE = route(async (_request: Request, { params }: Context) => {
  const actor = await requireUser();
  const { id } = await params;
  await deleteItinerary(actor, id);
  return ok({ deleted: true });
});
