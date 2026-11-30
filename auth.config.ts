import type { NextAuthConfig } from "next-auth";
import type { Role } from "@/types";

/**
 * The part of the auth setup that needs no database. It is shared by
 * `auth.ts` (the full setup) and `proxy.ts` (which only reads the signed
 * session cookie), so the proxy stays fast and never opens a DB connection.
 */
export default {
  pages: { signIn: "/login", error: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  providers: [],
  callbacks: {
    // Copy id and role from the token onto the session object.
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      session.user.role = (token.role as Role | undefined) ?? "USER";
      return session;
    },
  },
} satisfies NextAuthConfig;

/** Where each role lands after signing in. */
export function homeForRole(role: Role | undefined) {
  if (role === "ADMIN") return "/admin";
  if (role === "OPERATOR") return "/operator";
  return "/dashboard";
}
