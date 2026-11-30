import { requireUser } from "@/lib/auth/session";
import { ok, route } from "@/lib/http";
import { setFavourite } from "@/lib/services/favourites";

type Context = { params: Promise<{ id: string }> };

/** PUT /api/favourites/:id: save a destination (id or slug). */
export const PUT = route(async (_request: Request, { params }: Context) => {
  const actor = await requireUser();
  const { id } = await params;
  return ok(await setFavourite(actor, id, true));
});

/** DELETE /api/favourites/:id: remove it again. */
export const DELETE = route(async (_request: Request, { params }: Context) => {
  const actor = await requireUser();
  const { id } = await params;
  return ok(await setFavourite(actor, id, false));
});
