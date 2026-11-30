import type { Metadata } from "next";
import { AreaShell } from "@/components/dashboard/AreaShell";
import { getRegion } from "@/data/regions";
import { requirePageUser } from "@/lib/auth/session";

export const metadata: Metadata = { robots: { index: false } };

/** Operator area: only operators (and admins) get past this server check. */
export default async function OperatorLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageUser("/operator", "OPERATOR", "ADMIN");
  const regions = user.operatorRegions.map((r) => getRegion(r)?.name).filter(Boolean).join(", ");
  return (
    <AreaShell
      eyebrow="Operator desk"
      title={<>{user.company ?? user.name}</>}
      subtitle={regions ? `Trip requests in ${regions}.` : "Trip requests from travellers."}
      nav={[{ href: "/operator", label: "Requests", exact: false }]}
    >
      {children}
    </AreaShell>
  );
}
