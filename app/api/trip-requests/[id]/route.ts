import { requireRole, requireUser } from "@/lib/auth/session";
import { ok, readJson, route } from "@/lib/http";
import { cancelTripRequest, deleteTripRequest, getTripRequest, setTripRequestStatus } from "@/lib/services/trip-requests";
import { requestStatusSchema } from "@/lib/validation/schemas";

type Context = { params: Promise<{ id: string }> };

/** GET /api/trip-requests/:id: only if it is in the viewer's scope; else 404. */
export const GET = route(async (_request: Request, { params }: Context) => {
  const actor = await requireUser();
  const { id } = await params;
  return ok({ tripRequest: await getTripRequest(actor, id) });
});

/**
 * PATCH /api/trip-requests/:id  { "status": "..." }
 * Admins can set any status. The owner can only set CANCELLED.
 */
export const PATCH = route(async (request: Request, { params }: Context) => {
  const actor = await requireUser();
  const { id } = await params;
  const { status } = await readJson(request, requestStatusSchema);
  const tripRequest =
    actor.role === "ADMIN" || status !== "CANCELLED"
      ? await setTripRequestStatus(actor, id, status)
      : await cancelTripRequest(actor, id);
  return ok({ tripRequest });
});

/** DELETE /api/trip-requests/:id: admin only. */
export const DELETE = route(async (_request: Request, { params }: Context) => {
  const actor = await requireRole("ADMIN");
  const { id } = await params;
  await deleteTripRequest(actor, id);
  return ok({ deleted: true });
});
