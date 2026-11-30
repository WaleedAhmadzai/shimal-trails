import { getCurrentUser, requireRole } from "@/lib/auth/session";
import { created, ok, readJson, route } from "@/lib/http";
import { createDestination, listDestinations } from "@/lib/services/destinations";
import { destinationListQuerySchema, destinationSchema } from "@/lib/validation/schemas";

/**
 * GET /api/destinations?q=&region=&difficulty=&month=&page=&limit=
 * Public. Search, filter and paginate. Admins may add ?drafts=1.
 */
export const GET = route(async (request: Request) => {
  const params = new URL(request.url).searchParams;
  const query = destinationListQuerySchema.parse(Object.fromEntries(params));
  const actor = await getCurrentUser();
  const includeUnpublished = params.get("drafts") === "1" && actor?.role === "ADMIN";
  return ok(await listDestinations({ ...query, includeUnpublished }));
});

/** POST /api/destinations: admin only. */
export const POST = route(async (request: Request) => {
  const actor = await requireRole("ADMIN");
  const input = await readJson(request, destinationSchema);
  return created({ destination: await createDestination(actor, input) });
});
