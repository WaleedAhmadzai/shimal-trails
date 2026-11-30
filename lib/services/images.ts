import "server-only";
import type { Actor } from "@/lib/auth/session";
import { AppError, assertObjectId, badRequest, forbidden, notFound } from "@/lib/errors";
import { prisma } from "@/lib/prisma";

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

// We do not trust the file name or the browser's content type: the real
// type is read from the first bytes of the file ("magic numbers").
function sniffType(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  return null;
}

/** Store an uploaded photo in the database and return the path to serve it. */
export async function saveImage(actor: Actor, file: File): Promise<{ id: string; src: string }> {
  if (actor.role !== "ADMIN") throw forbidden("Only admins can upload photos.");
  if (file.size === 0) throw badRequest("Choose a photo to upload.");
  if (file.size > MAX_IMAGE_BYTES) throw new AppError(413, "The photo must be 2 MB or smaller.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const contentType = sniffType(bytes);
  if (!contentType) throw new AppError(415, "Upload a JPEG, PNG or WebP image.");
  const image = await prisma.image.create({
    data: { contentType, size: bytes.byteLength, data: Buffer.from(bytes), uploadedById: actor.id },
    select: { id: true },
  });
  return { id: image.id, src: `/api/images/${image.id}` };
}

export async function getImage(id: string) {
  assertObjectId(id, "Image");
  const image = await prisma.image.findUnique({ where: { id }, select: { contentType: true, data: true } });
  if (!image) throw notFound("Image");
  return image;
}
