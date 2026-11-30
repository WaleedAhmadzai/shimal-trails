import "server-only";
import bcrypt from "bcryptjs";
import type { Actor } from "@/lib/auth/session";
import { assertObjectId, badRequest, conflict, forbidden, notFound } from "@/lib/errors";
import { fromRegion, toRegion } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import type { RegionId, Role } from "@/types";

const BCRYPT_ROUNDS = 12;

/** The only user fields that ever leave the server. No password hash. */
const publicUser = {
  id: true,
  name: true,
  email: true,
  role: true,
  company: true,
  operatorRegions: true,
  createdAt: true,
} as const;

export interface UserView {
  id: string;
  name: string;
  email: string;
  role: Role;
  company: string | null;
  operatorRegions: RegionId[];
  createdAt: string;
}

type Row = { id: string; name: string; email: string; role: Role; company: string | null; operatorRegions: Parameters<typeof fromRegion>[0][]; createdAt: Date };

const toView = (u: Row): UserView => ({
  ...u,
  operatorRegions: u.operatorRegions.map(fromRegion),
  createdAt: u.createdAt.toISOString(),
});

export async function registerUser(input: { name: string; email: string; password: string }): Promise<UserView> {
  const existing = await prisma.user.findUnique({ where: { email: input.email }, select: { id: true } });
  if (existing) throw conflict("An account with this email already exists.", { email: "An account with this email already exists." });
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
  // New accounts are always travellers; only an admin can grant other roles.
  const user = await prisma.user.create({
    data: { name: input.name, email: input.email, passwordHash, role: "USER" },
    select: publicUser,
  });
  return toView(user);
}

export async function updateProfile(actor: Actor, input: { name: string }): Promise<UserView> {
  const user = await prisma.user.update({ where: { id: actor.id }, data: { name: input.name }, select: publicUser });
  return toView(user);
}

export async function changePassword(actor: Actor, input: { currentPassword: string; password: string }): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id: actor.id }, select: { passwordHash: true } });
  if (!user?.passwordHash) throw badRequest("This account signs in with Google and has no password.");
  const ok = await bcrypt.compare(input.currentPassword, user.passwordHash);
  if (!ok) throw badRequest("Some fields are invalid.", { currentPassword: "That is not your current password." });
  await prisma.user.update({ where: { id: actor.id }, data: { passwordHash: await bcrypt.hash(input.password, BCRYPT_ROUNDS) } });
}

export async function listUsers(actor: Actor, query: { q?: string } = {}): Promise<UserView[]> {
  if (actor.role !== "ADMIN") throw forbidden();
  const users = await prisma.user.findMany({
    where: query.q
      ? { OR: [{ name: { contains: query.q, mode: "insensitive" } }, { email: { contains: query.q, mode: "insensitive" } }] }
      : {},
    select: publicUser,
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return users.map(toView);
}

export async function setUserRole(
  actor: Actor,
  id: string,
  input: { role: Role; company?: string; operatorRegions: RegionId[] },
): Promise<UserView> {
  if (actor.role !== "ADMIN") throw forbidden();
  assertObjectId(id, "User");
  const target = await prisma.user.findUnique({ where: { id }, select: { role: true } });
  if (!target) throw notFound("User");
  // An admin cannot lock everyone out by removing the last admin (or themselves).
  if (target.role === "ADMIN" && input.role !== "ADMIN") {
    if (id === actor.id) throw conflict("You cannot remove your own admin role.");
    const admins = await prisma.user.count({ where: { role: "ADMIN" } });
    if (admins <= 1) throw conflict("There must be at least one admin.");
  }
  if (input.role === "OPERATOR" && input.operatorRegions.length === 0) {
    throw badRequest("Some fields are invalid.", { operatorRegions: "Choose at least one region for an operator." });
  }
  const user = await prisma.user.update({
    where: { id },
    data: {
      role: input.role,
      company: input.role === "OPERATOR" ? input.company || null : null,
      operatorRegions: input.role === "OPERATOR" ? input.operatorRegions.map(toRegion) : [],
    },
    select: publicUser,
  });
  return toView(user);
}

export async function deleteUser(actor: Actor, id: string): Promise<void> {
  if (actor.role !== "ADMIN") throw forbidden();
  assertObjectId(id, "User");
  if (id === actor.id) throw conflict("You cannot delete your own account here.");
  const target = await prisma.user.findUnique({ where: { id }, select: { id: true } });
  if (!target) throw notFound("User");
  await prisma.$transaction([
    prisma.user.update({ where: { id }, data: { favourites: { set: [] } } }),
    prisma.user.delete({ where: { id } }),
  ]);
}
