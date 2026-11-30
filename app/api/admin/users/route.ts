import { requireRole } from "@/lib/auth/session";
import { ok, route } from "@/lib/http";
import { listUsers } from "@/lib/services/users";

/** GET /api/admin/users?q=: admin only. Password hashes are never selected. */
export const GET = route(async (request: Request) => {
  const actor = await requireRole("ADMIN");
  const q = new URL(request.url).searchParams.get("q")?.trim().slice(0, 60) || undefined;
  return ok({ users: await listUsers(actor, { q }) });
});
