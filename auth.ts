import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import authConfig from "./auth.config";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation/schemas";
import type { Role } from "@/types";

export const googleEnabled = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);

// A throwaway hash made once at start-up. When the email is unknown we
// still run one comparison against it, so the response time does not reveal
// whether an account exists.
const DUMMY_HASH = bcrypt.hashSync(crypto.randomUUID(), 12);

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        const user = await prisma.user.findUnique({
          where: { email },
          select: { id: true, name: true, email: true, role: true, passwordHash: true },
        });
        const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
        if (!user || !user.passwordHash || !ok) return null;

        // Never return the hash: only what the session needs.
        return { id: user.id, name: user.name, email: user.email, role: user.role };
      },
    }),
    ...(googleEnabled ? [Google] : []),
  ],
  callbacks: {
    ...authConfig.callbacks,

    // Google sign-in: create the account on first use (role USER).
    async signIn({ user, account }) {
      if (account?.provider !== "google") return true;
      if (!user.email) return false;
      const email = user.email.toLowerCase();
      await prisma.user.upsert({
        where: { email },
        update: { image: user.image ?? undefined },
        create: { email, name: user.name ?? email.split("@")[0], image: user.image, role: "USER" },
      });
      return true;
    },

    // Put our database id and role into the signed token at sign-in.
    async jwt({ token, user, account }) {
      if (user) {
        if (account?.provider === "google" && user.email) {
          const dbUser = await prisma.user.findUnique({
            where: { email: user.email.toLowerCase() },
            select: { id: true, role: true },
          });
          if (dbUser) {
            token.sub = dbUser.id;
            token.role = dbUser.role;
          }
        } else {
          token.sub = user.id;
          token.role = (user as { role?: Role }).role ?? "USER";
        }
      }
      return token;
    },
  },
});
