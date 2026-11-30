import type { Metadata } from "next";
import { AreaShell } from "@/components/dashboard/AreaShell";
import { requirePageUser } from "@/lib/auth/session";

export const metadata: Metadata = { robots: { index: false } };

const NAV = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/destinations", label: "Destinations" },
  { href: "/admin/requests", label: "Requests" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/reviews", label: "Reviews" },
];

/**
 * Admin area. proxy.ts already blocks non-admins; this layout checks the
 * role again against the database, so the pages are safe even if the proxy
 * were misconfigured.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requirePageUser("/admin", "ADMIN");
  return (
    <AreaShell eyebrow="Admin panel" title={<>Run the <em>trails</em></>} subtitle="Manage destinations, trip requests, users and reviews." nav={NAV}>
      {children}
    </AreaShell>
  );
}
