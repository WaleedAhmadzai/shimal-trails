import type { Metadata } from "next";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { RequestCard } from "@/components/dashboard/RequestViews";
import { PageHeader } from "@/components/dashboard/ui";
import { requirePageUser } from "@/lib/auth/session";
import { listTripRequests } from "@/lib/services/trip-requests";

export const metadata: Metadata = { title: "My trip requests" };

export default async function RequestsPage() {
  const user = await requirePageUser("/dashboard/requests");
  // Scope to the user's own requests, even for an operator or admin account.
  const requests = await listTripRequests({ ...user, role: "USER" });

  return (
    <>
      <PageHeader
        title="Trip requests"
        description="Requests you sent to local operators, and the quotes they sent back."
        action={<Button href="/plan-trip" variant="pine" size="sm">New request</Button>}
      />
      {requests.length === 0 ? (
        <EmptyState title="No requests yet" description="Build an itinerary, then ask a local operator for a quote.">
          <Button href="/itinerary" variant="pine">Open the builder</Button>
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {requests.map((request) => (
            <li key={request.id}>
              <RequestCard request={request} href={`/dashboard/requests/${request.id}`} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
