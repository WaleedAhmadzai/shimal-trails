import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/common/Button";
import { OpenInBuilderButton } from "@/components/dashboard/OpenInBuilderButton";
import { Card } from "@/components/dashboard/ui";
import { DayTimeline } from "@/components/itinerary/DayTimeline";
import { ElevationProfile } from "@/components/itinerary/ElevationProfile";
import { TripSummary } from "@/components/itinerary/TripSummary";
import { WarningList } from "@/components/itinerary/WarningList";
import { requirePageUser } from "@/lib/auth/session";
import { planSaved } from "@/lib/data/trips";
import { getNode } from "@/lib/itinerary";
import { orNotFound } from "@/lib/page-guards";
import { getItinerary } from "@/lib/services/itineraries";

export const metadata: Metadata = { title: "Itinerary" };

type Props = { params: Promise<{ id: string }> };

/**
 * Server Component. getItinerary checks that the itinerary belongs to the
 * signed-in user: putting another user's id in the URL shows the 404 page.
 */
export default async function ItineraryDetailPage({ params }: Props) {
  const { id } = await params;
  const user = await requirePageUser(`/dashboard/itineraries/${id}`);
  const saved = await orNotFound(getItinerary(user, id));
  const { itinerary, plan, cost, warnings } = await planSaved(saved);
  const flagged = warnings.flatMap((w) => (w.day && w.severity !== "info" ? [w.day] : []));
  const loadable = { ...saved, savedId: saved.id, stops: itinerary.stops };

  return (
    <>
      <Link href="/dashboard/itineraries" className="mb-6 inline-flex items-center gap-1 text-sm text-pine underline-offset-4 hover:underline">
        <ChevronLeft className="size-4" aria-hidden /> All itineraries
      </Link>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="text-5xl leading-tight">{saved.title}</h2>
        <div className="flex flex-wrap gap-2">
          <OpenInBuilderButton plan={loadable} />
          <OpenInBuilderButton plan={loadable} label="Request a quote" variant="accent" />
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_24rem] lg:items-start">
        <div className="space-y-8">
          <Card>
            <h3 className="font-sans text-base font-medium">Where you sleep, night by night</h3>
            <ElevationProfile className="mt-4" days={plan.days} startAltitudeM={getNode(itinerary.startCity)?.altitudeM ?? 540} />
          </Card>
          <section aria-labelledby="days-heading">
            <h3 id="days-heading" className="mb-6 text-3xl">Day by day</h3>
            <DayTimeline days={plan.days} flaggedDays={flagged} />
          </section>
        </div>
        <aside className="space-y-4 lg:sticky lg:top-24">
          <TripSummary itinerary={itinerary} plan={plan} cost={cost} />
          <Card>
            <h3 className="mb-3 font-sans text-base font-medium">Checks</h3>
            <WarningList warnings={warnings} />
          </Card>
          <Button href="/dashboard/requests" variant="outline" className="w-full">My trip requests</Button>
        </aside>
      </div>
    </>
  );
}
