import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import authConfig, { homeForRole } from "./auth.config";

// The proxy is the FIRST check, not the only one. It reads the signed
// session cookie (no database call) and turns people away before a page
// renders. Every page, Route Handler and Server Action still checks the
// session and role again on the server (see lib/auth/session.ts).

const { auth } = NextAuth(authConfig);

const AUTH_PAGES = ["/login", "/register"];
const ROLE_AREAS = [
  { prefix: "/admin", roles: ["ADMIN"] },
  { prefix: "/operator", roles: ["OPERATOR", "ADMIN"] },
] as const;

export const proxy = auth((req) => {
  const { pathname, search } = req.nextUrl;
  const user = req.auth?.user;

  // Signed-in users have no business on the login or register pages.
  if (AUTH_PAGES.includes(pathname)) {
    return user ? NextResponse.redirect(new URL(homeForRole(user.role), req.nextUrl)) : NextResponse.next();
  }

  // Everything else in the matcher needs a session.
  if (!user) {
    const login = new URL("/login", req.nextUrl);
    login.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(login);
  }

  // Role-only areas: show the 403 page to everyone else.
  const area = ROLE_AREAS.find((a) => pathname === a.prefix || pathname.startsWith(`${a.prefix}/`));
  if (area && !(area.roles as readonly string[]).includes(user.role)) {
    return NextResponse.rewrite(new URL("/forbidden", req.nextUrl), { status: 403 });
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/operator/:path*", "/plan-trip", "/login", "/register"],
};
