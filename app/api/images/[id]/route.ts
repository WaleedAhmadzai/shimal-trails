import { route } from "@/lib/http";
import { getImage } from "@/lib/services/images";

type Context = { params: Promise<{ id: string }> };

/** GET /api/images/:id: public. Serves an uploaded destination photo. */
export const GET = route(async (_request: Request, { params }: Context) => {
  const { id } = await params;
  const image = await getImage(id);
  return new Response(new Uint8Array(image.data), {
    headers: {
      "Content-Type": image.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
});
