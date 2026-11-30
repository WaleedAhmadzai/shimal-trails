"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export interface DashboardNavProps {
  links: { href: string; label: string; exact?: boolean }[];
  label: string;
}

/** Client Component: highlights the tab for the current page (usePathname). */
export function DashboardNav({ links, label }: DashboardNavProps) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
      <ul className="flex w-max gap-1 rounded-full border border-line bg-snow p-1 shadow-soft">
        {links.map((link) => {
          const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "block rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition",
                  active ? "bg-ink text-snow" : "text-ink-2 hover:bg-pine-soft hover:text-pine-deep",
                )}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
