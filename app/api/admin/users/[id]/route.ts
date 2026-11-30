import { requireRole } from "@/lib/auth/session";
import { ok, readJson, route } from "@/lib/http";
import { deleteUser, setUserRole } from "@/lib/services/users";
import { userAdminSchema } from "@/lib/validation/schemas";

type Context = { params: Promise<{ id: string }> };

/** PATCH /api/admin/users/:id: change a user's role. Admin only. */
export const PATCH = route(async (request: Request, { params }: Context) => {
  const actor = await requireRole("ADMIN");
  const { id } = await params;
  const input = await readJson(request, userAdminSchema);
  return ok({ user: await setUserRole(actor, id, input) });
});

/** DELETE /api/admin/users/:id: admin only. */
export const DELETE = route(async (_request: Request, { params }: Context) => {
  const actor = await requireRole("ADMIN");
  const { id } = await params;
  await deleteUser(actor, id);
  return ok({ deleted: true });
});
