import type { Metadata } from "next";
import { AreaShell } from "@/components/dashboard/AreaShell";
import { requirePageUser } from "@/lib/auth/session";

export const metadata: Metadata = { robots: { index: false } };

const NAV = [
  { href: "/dashboard", label: "Overview", exact: true },
  { href: "/dashboard/itineraries", label: "Itineraries" },
  { href: "/dashboard/requests", label: "Requests" },
  { href: "/dashboard/favourites", label: "Favourites" },
  { href: "/dashboard/profile", label: "Profile" },
];

/** Every page under /dashboard needs a signed-in user (checked on the server). */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageUser("/dashboard");
  return (
    <AreaShell
      eyebrow="My account"
      title={<>Salaam, <em>{user.name.split(" ")[0]}</em></>}
      subtitle="Your saved itineraries, trip requests and favourite places."
      nav={NAV}
    >
      {children}
    </AreaShell>
  );
}
