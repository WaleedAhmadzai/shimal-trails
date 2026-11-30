import { requireUser } from "@/lib/auth/session";
import { created, ok, readJson, route } from "@/lib/http";
import { createTripRequest, listTripRequests } from "@/lib/services/trip-requests";
import { requestStatusSchema, tripRequestSchema } from "@/lib/validation/schemas";

/**
 * GET /api/trip-requests?status=
 * Travellers see their own, operators see open requests in their regions,
 * admins see all.
 */
export const GET = route(async (request: Request) => {
  const actor = await requireUser();
  const status = new URL(request.url).searchParams.get("status");
  const filter = status ? requestStatusSchema.parse({ status }) : {};
  return ok({ tripRequests: await listTripRequests(actor, filter) });
});

/** POST /api/trip-requests: send a request for a quote. */
export const POST = route(async (request: Request) => {
  const actor = await requireUser();
  const input = await readJson(request, tripRequestSchema);
  return created({ tripRequest: await createTripRequest(actor, input) });
});
