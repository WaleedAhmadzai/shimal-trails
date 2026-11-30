"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut, Menu, X } from "lucide-react";
import { Logo } from "@/components/common/Logo";
import { logoutAction } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";
import { ItineraryCount } from "./ItineraryCount";
import { UserMenu, menuLinksFor, type NavUser } from "./UserMenu";

// Client Component: it needs useState for the mobile menu and the scroll
// state, a click handler for the menu button, and usePathname for the
// active link. None of that can run on the server. The signed-in user is
// passed in as a prop by the server layout.

export interface NavLink {
  href: string;
  label: string;
}

export interface NavbarProps {
  links: NavLink[];
  user: NavUser | null;
}

export function Navbar({ links, user }: NavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const overHero = pathname === "/" && !scrolled && !open;

  // Close the menu after navigating (adjusting state during render).
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock page scroll while the menu is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header
      className={cn(
        "no-print fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,color] duration-300",
        overHero
          ? "bg-transparent"
          : open
            ? "bg-paper shadow-[0_1px_0_var(--color-line)]"
            : "bg-snow/80 shadow-[0_1px_0_var(--color-line)] backdrop-blur-xl",
      )}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-snow"
      >
        Skip to content
      </a>
      <nav className="container-page flex h-18 items-center justify-between gap-6" aria-label="Main">
        <Logo tone={overHero ? "light" : "dark"} />

        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "relative rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition",
                  overHero ? "text-snow/85 hover:text-snow" : "text-ink-2 hover:text-pine",
                  isActive(link.href) &&
                    "after:absolute after:inset-x-4 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-apricot-bright",
                )}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <ItineraryCount tone={overHero ? "light" : "dark"} className="hidden sm:inline-flex" />
          {user ? (
            <UserMenu user={user} tone={overHero ? "light" : "dark"} />
          ) : (
            <Link
              href="/login"
              className={cn(
                "hidden h-10 items-center rounded-full px-4 text-sm font-medium whitespace-nowrap transition sm:inline-flex",
                overHero ? "text-snow hover:bg-snow/15" : "text-ink hover:bg-pine-soft hover:text-pine-deep",
              )}
            >
              Sign in
            </Link>
          )}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className={cn(
              "grid size-11 place-items-center rounded-full transition lg:hidden",
              overHero ? "text-snow hover:bg-snow/15" : "text-ink hover:bg-pine-soft",
            )}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-18 animate-fade overflow-y-auto bg-paper pb-10 lg:hidden">
          <ul className="container-page flex flex-col gap-1 pt-4">
            {links.map((link, i) => (
              <li key={link.href} className="animate-rise" style={{ animationDelay: `${i * 50}ms` }}>
                <Link
                  href={link.href}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className="flex items-baseline justify-between border-b border-line py-4 font-display text-4xl"
                >
                  {link.label}
                  <span className="font-mono text-xs text-muted">0{i + 1}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="container-page mt-6 space-y-3">
            <ItineraryCount className="h-12 w-full justify-center" />
            {user ? (
              <>
                <ul className="grid grid-cols-2 gap-2">
                  {menuLinksFor(user.role).map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="flex items-center gap-2 rounded-2xl border border-line bg-snow px-3 py-3 text-sm">
                        <link.icon className="size-4 text-pine" aria-hidden />
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <form action={logoutAction}>
                  <button type="submit" className="flex h-12 w-full items-center justify-center gap-2 rounded-full border border-line-strong text-sm font-medium text-danger">
                    <LogOut className="size-4" aria-hidden /> Sign out
                  </button>
                </form>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/login" className="flex h-12 items-center justify-center rounded-full border border-line-strong text-sm font-medium">
                  Sign in
                </Link>
                <Link href="/register" className="flex h-12 items-center justify-center rounded-full bg-ink text-sm font-medium text-snow">
                  Create account
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
