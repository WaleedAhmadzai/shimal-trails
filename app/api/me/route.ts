import { requireUser } from "@/lib/auth/session";
import { ok, route } from "@/lib/http";

/** GET /api/me: the signed-in user (never includes the password hash). */
export const GET = route(async () => {
  const user = await requireUser();
  return ok({ user });
});
