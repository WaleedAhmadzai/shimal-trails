import { requireUser } from "@/lib/auth/session";
import { ok, route } from "@/lib/http";
import { listFavouriteSlugs } from "@/lib/services/favourites";

/** GET /api/favourites: slugs of the signed-in user's saved destinations. */
export const GET = route(async () => {
  const actor = await requireUser();
  return ok({ favourites: await listFavouriteSlugs(actor.id) });
});
