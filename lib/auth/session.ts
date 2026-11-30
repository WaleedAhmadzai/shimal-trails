import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { forbidden, unauthorized } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { fromRegion } from "@/lib/mappers";
import type { RegionId, Role } from "@/types";

/** The signed-in user as the rest of the app sees them. No password hash. */
export interface Actor {
  id: string;
  name: string;
  email: string;
  role: Role;
  image: string | null;
  company: string | null;
  operatorRegions: RegionId[];
}

/**
 * The current user, or null. The session cookie only proves who signed in;
 * we re-read the user from the database on every request, so a deleted
 * account or a changed role takes effect immediately, not when the cookie
 * expires. `cache` makes this one query per request, however often it is
 * called.
 */
export const getCurrentUser = cache(async (): Promise<Actor | null> => {
  const session = await auth();
  const id = session?.user?.id;
  if (!id || !/^[a-f\d]{24}$/i.test(id)) return null;
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, role: true, image: true, company: true, operatorRegions: true },
  });
  if (!user) return null;
  return { ...user, operatorRegions: user.operatorRegions.map(fromRegion) };
});

/** For Route Handlers and Server Actions: throws 401 when signed out. */
export async function requireUser(): Promise<Actor> {
  const user = await getCurrentUser();
  if (!user) throw unauthorized();
  return user;
}

/** For Route Handlers and Server Actions: throws 401 or 403. */
export async function requireRole(...roles: Role[]): Promise<Actor> {
  const user = await requireUser();
  if (!roles.includes(user.role)) throw forbidden();
  return user;
}

/** For pages: redirects to the login page, or shows the 403 page. */
export async function requirePageUser(callbackUrl: string, ...roles: Role[]): Promise<Actor> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  if (roles.length > 0 && !roles.includes(user.role)) redirect("/forbidden");
  return user;
}
