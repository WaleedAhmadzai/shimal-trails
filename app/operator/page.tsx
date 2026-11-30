import type { Metadata } from "next";
import { Inbox, Send, Trophy } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { RequestCard } from "@/components/dashboard/RequestViews";
import { PageHeader, StatCard } from "@/components/dashboard/ui";
import { requirePageUser } from "@/lib/auth/session";
import { listTripRequests } from "@/lib/services/trip-requests";

export const metadata: Metadata = { title: "Operator desk" };

/**
 * Server Component. listTripRequests scopes the query by role: an operator
 * only receives open requests in their own regions, plus ones they quoted.
 */
export default async function OperatorPage() {
  const user = await requirePageUser("/operator", "OPERATOR", "ADMIN");
  const requests = await listTripRequests(user);
  const mine = (r: (typeof requests)[number]) => r.quotes.some((q) => q.operatorId === user.id);
  const fresh = requests.filter((r) => !mine(r) && (r.status === "NEW" || r.status === "QUOTED"));
  const quoted = requests.filter(mine);
  const won = quoted.filter((r) => r.quotes.some((q) => q.operatorId === user.id && q.status === "ACCEPTED"));

  return (
    <div className="space-y-12">
      <section aria-label="Summary" className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Waiting for your quote" value={fresh.length} icon={Inbox} tone="apricot" />
        <StatCard label="Quotes sent" value={quoted.length} icon={Send} tone="glacier" />
        <StatCard label="Quotes accepted" value={won.length} icon={Trophy} />
      </section>

      <section>
        <PageHeader title="New requests" description="Travellers in your regions who have not had a quote from you yet." />
        {fresh.length === 0 ? (
          <EmptyState icon={Inbox} title="All caught up" description="New requests in your regions will appear here." />
        ) : (
          <ul className="space-y-3">
            {fresh.map((request) => (
              <li key={request.id}>
                <RequestCard request={request} href={`/operator/requests/${request.id}`} showOwner />
              </li>
            ))}
          </ul>
        )}
      </section>

      {quoted.length > 0 && (
        <section>
          <PageHeader title="Your quotes" description="Requests you have already replied to." />
          <ul className="space-y-3">
            {quoted.map((request) => (
              <li key={request.id}>
                <RequestCard request={request} href={`/operator/requests/${request.id}`} showOwner />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
