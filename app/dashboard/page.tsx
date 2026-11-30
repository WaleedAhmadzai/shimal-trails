import type { Metadata } from "next";
import { Heart, Map, MessageSquareQuote, Sparkles } from "lucide-react";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { RequestCard } from "@/components/dashboard/RequestViews";
import { PageHeader, StatCard } from "@/components/dashboard/ui";
import { requirePageUser } from "@/lib/auth/session";
import { listFavouriteSlugs } from "@/lib/services/favourites";
import { listItineraries } from "@/lib/services/itineraries";
import { listTripRequests } from "@/lib/services/trip-requests";

export const metadata: Metadata = { title: "My dashboard" };

/** Server Component: every number here is read from the database for the signed-in user only. */
export default async function DashboardPage() {
  const user = await requirePageUser("/dashboard");
  const [itineraries, requests, favourites] = await Promise.all([
    listItineraries(user),
    // Always the user's own requests here, whatever their role.
    listTripRequests({ ...user, role: "USER" }),
    listFavouriteSlugs(user.id),
  ]);
  const waiting = requests.filter((r) => r.status === "QUOTED").length;
  const open = requests.filter((r) => r.status === "NEW" || r.status === "QUOTED");

  return (
    <div className="space-y-12">
      <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Saved itineraries" value={itineraries.length} icon={Map} href="/dashboard/itineraries" />
        <StatCard label="Open requests" value={open.length} icon={MessageSquareQuote} href="/dashboard/requests" tone="glacier" />
        <StatCard label="Quotes to review" value={waiting} icon={Sparkles} href="/dashboard/requests" tone="apricot" note={waiting > 0 ? "An operator has replied" : undefined} />
        <StatCard label="Favourites" value={favourites.length} icon={Heart} href="/dashboard/favourites" tone="ink" />
      </section>

      <section>
        <PageHeader
          title="Recent requests"
          description="Quotes from local operators appear here."
          action={<Button href="/dashboard/requests" variant="outline" size="sm">All requests</Button>}
        />
        {requests.length === 0 ? (
          <EmptyState title="No requests yet" description="Build an itinerary, then ask a local operator for a quote.">
            <Button href="/itinerary" variant="pine">Open the builder</Button>
          </EmptyState>
        ) : (
          <ul className="space-y-3">
            {requests.slice(0, 3).map((request) => (
              <li key={request.id}>
                <RequestCard request={request} href={`/dashboard/requests/${request.id}`} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-5 rounded-3xl bg-gradient-to-br from-pine-deep to-ink p-8 text-snow sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-4xl">Plan your next trip</h2>
          <p className="mt-1 text-snow/70">Pick places, set the nights, and see the days, checks and cost.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button href="/itinerary" variant="accent">Build an itinerary</Button>
          <Button href="/destinations" variant="light">Browse destinations</Button>
        </div>
      </section>
    </div>
  );
}
