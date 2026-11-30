import { requireUser } from "@/lib/auth/session";
import { created, ok, readJson, route } from "@/lib/http";
import { createItinerary, listItineraries } from "@/lib/services/itineraries";
import { itinerarySchema } from "@/lib/validation/schemas";

/** GET /api/itineraries: the signed-in user's own itineraries. */
export const GET = route(async () => {
  const actor = await requireUser();
  return ok({ itineraries: await listItineraries(actor) });
});

/** POST /api/itineraries: save a new itinerary. */
export const POST = route(async (request: Request) => {
  const actor = await requireUser();
  const input = await readJson(request, itinerarySchema);
  return created({ itinerary: await createItinerary(actor, input) });
});
