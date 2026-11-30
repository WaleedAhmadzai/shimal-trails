import { PrismaClient } from "@prisma/client";

// One shared Prisma Client for the whole app. In development, Next.js
// reloads modules on every change; keeping the client on `globalThis` stops
// each reload from opening a new set of database connections.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
