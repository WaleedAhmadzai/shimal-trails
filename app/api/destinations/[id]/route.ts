import { getCurrentUser, requireRole } from "@/lib/auth/session";
import { ok, readJson, route } from "@/lib/http";
import { deleteDestination, getDestination, updateDestination } from "@/lib/services/destinations";
import { destinationSchema } from "@/lib/validation/schemas";

type Context = { params: Promise<{ id: string }> };

/** GET /api/destinations/:id: public. `:id` may be the database id or the slug. */
export const GET = route(async (_request: Request, { params }: Context) => {
  const { id } = await params;
  return ok({ destination: await getDestination(id, await getCurrentUser()) });
});

/** PUT /api/destinations/:id: admin only. Replaces the destination. */
export const PUT = route(async (request: Request, { params }: Context) => {
  const actor = await requireRole("ADMIN");
  const { id } = await params;
  const input = await readJson(request, destinationSchema);
  return ok({ destination: await updateDestination(actor, id, input) });
});

/** DELETE /api/destinations/:id: admin only. */
export const DELETE = route(async (_request: Request, { params }: Context) => {
  const actor = await requireRole("ADMIN");
  const { id } = await params;
  await deleteDestination(actor, id);
  return ok({ deleted: true });
});
