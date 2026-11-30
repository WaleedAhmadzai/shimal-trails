"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Heart, LayoutDashboard, LogOut, Map, MessageSquareQuote, ShieldCheck, UserRound } from "lucide-react";
import { logoutAction } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";
import type { Role } from "@/types";

export interface NavUser {
  name: string;
  email: string;
  role: Role;
}

export interface UserMenuProps {
  user: NavUser;
  tone?: "dark" | "light";
}

const ROLE_LABEL: Record<Role, string> = { USER: "Traveller", OPERATOR: "Tour operator", ADMIN: "Admin" };

export function menuLinksFor(role: Role) {
  const links = [
    { href: "/dashboard", label: "My dashboard", icon: LayoutDashboard },
    { href: "/dashboard/itineraries", label: "Saved itineraries", icon: Map },
    { href: "/dashboard/requests", label: "My requests", icon: MessageSquareQuote },
    { href: "/dashboard/favourites", label: "Favourites", icon: Heart },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ];
  if (role === "OPERATOR") links.unshift({ href: "/operator", label: "Operator desk", icon: MessageSquareQuote });
  if (role === "ADMIN") links.unshift({ href: "/admin", label: "Admin panel", icon: ShieldCheck });
  return links;
}

/** Client Component: the avatar button opens and closes a menu (useState, clicks, Escape). */
export function UserMenu({ user, tone = "dark" }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState("");
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const initials = user.name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Account menu for ${user.name}`}
        className={cn(
          "flex h-10 items-center gap-1.5 rounded-full pl-1 pr-2 transition",
          tone === "light" ? "bg-snow/15 text-snow ring-1 ring-snow/25 hover:bg-snow/25" : "bg-snow text-ink ring-1 ring-line-strong hover:ring-pine",
        )}
      >
        <span className="grid size-8 place-items-center rounded-full bg-apricot text-xs font-semibold text-snow">{initials}</span>
        <ChevronDown className={cn("size-4 transition", open && "rotate-180")} aria-hidden />
      </button>

      {open && (
        <div role="menu" className="absolute right-0 top-12 z-50 w-64 origin-top-right animate-fade overflow-hidden rounded-2xl border border-line bg-snow text-ink shadow-lift">
          <div className="border-b border-line bg-paper px-4 py-3">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
            <p className="mt-1.5 inline-block rounded-full bg-pine-soft px-2 py-0.5 text-[0.68rem] font-medium text-pine">{ROLE_LABEL[user.role]}</p>
          </div>
          <ul className="p-1.5">
            {menuLinksFor(user.role).map((link) => (
              <li key={link.href}>
                <Link href={link.href} role="menuitem" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-pine-soft hover:text-pine-deep">
                  <link.icon className="size-4 text-muted" aria-hidden />
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <form action={logoutAction} className="border-t border-line p-1.5">
            <button type="submit" role="menuitem" className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-danger hover:bg-danger-soft">
              <LogOut className="size-4" aria-hidden />
              Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
