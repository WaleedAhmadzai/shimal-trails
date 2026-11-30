import { requireRole } from "@/lib/auth/session";
import { badRequest } from "@/lib/errors";
import { created, route } from "@/lib/http";
import { saveImage } from "@/lib/services/images";

/** POST /api/uploads (multipart form, field "file"): admin only. */
export const POST = route(async (request: Request) => {
  const actor = await requireRole("ADMIN");
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    throw badRequest("Send the photo as multipart form data.");
  }
  const file = form.get("file");
  if (!(file instanceof File)) throw badRequest("Choose a photo to upload.");
  return created(await saveImage(actor, file));
});
