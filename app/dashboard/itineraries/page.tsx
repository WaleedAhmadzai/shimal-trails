import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Trash2, Users } from "lucide-react";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { OpenInBuilderButton } from "@/components/dashboard/OpenInBuilderButton";
import { Flash, PageHeader } from "@/components/dashboard/ui";
import { SubmitButton } from "@/components/forms/SubmitButton";
import { TIER_LABELS } from "@/data/pricing";
import { deleteItineraryAction } from "@/lib/actions/trips";
import { requirePageUser } from "@/lib/auth/session";
import { planSaved } from "@/lib/data/trips";
import { listItineraries } from "@/lib/services/itineraries";
import { formatDate, formatPkr } from "@/lib/utils";

export const metadata: Metadata = { title: "Saved itineraries" };

type Props = { searchParams: Promise<{ deleted?: string }> };

export default async function ItinerariesPage({ searchParams }: Props) {
  const user = await requirePageUser("/dashboard/itineraries");
  const { deleted } = await searchParams;
  const itineraries = await listItineraries(user);
  const planned = await Promise.all(itineraries.map(async (saved) => ({ saved, ...(await planSaved(saved)) })));

  return (
    <>
      <PageHeader
        title="Saved itineraries"
        description="Plans you saved from the builder. Open one to edit it or ask for a quote."
        action={<Button href="/itinerary" variant="pine" size="sm">New itinerary</Button>}
      />
      {deleted && <Flash>Itinerary deleted.</Flash>}
      {planned.length === 0 ? (
        <EmptyState title="Nothing saved yet" description="Build a plan and press “Save itinerary” to keep it here.">
          <Button href="/itinerary" variant="pine">Open the builder</Button>
        </EmptyState>
      ) : (
        <ul className="grid gap-5 lg:grid-cols-2">
          {planned.map(({ saved, plan, cost, warnings }) => {
            const problems = warnings.filter((w) => w.severity === "error").length;
            return (
              <li key={saved.id} className="flex flex-col rounded-3xl border border-line bg-snow p-6 shadow-soft">
                <div className="flex items-start justify-between gap-4">
                  <Link href={`/dashboard/itineraries/${saved.id}`} className="font-display text-3xl leading-tight hover:text-pine">
                    {saved.title}
                  </Link>
                  <span className="shrink-0 rounded-full bg-paper-2 px-3 py-1 font-mono text-xs">{plan.days.length} days</span>
                </div>
                <p className="mt-2 text-sm text-ink-2">{saved.stops.map((s) => s.name).join(" → ")}</p>
                <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                  <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4" aria-hidden />{formatDate(saved.startDate)}</span>
                  <span className="inline-flex items-center gap-1.5"><Users className="size-4" aria-hidden />{saved.travellers} · {TIER_LABELS[saved.tier]}</span>
                </p>
                {problems > 0 && (
                  <p className="mt-3 rounded-xl bg-danger-soft px-3 py-2 text-xs text-danger">
                    {problems} {problems === 1 ? "problem" : "problems"} with these dates. Open it to see the checks.
                  </p>
                )}
                <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-6">
                  <p className="text-sm text-muted">
                    est. per person
                    <span className="tabular block font-display text-2xl text-ink">{formatPkr(cost.perPerson)}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <OpenInBuilderButton plan={{ ...saved, savedId: saved.id, stops: saved.stops.map((s) => ({ slug: s.slug, nights: s.nights })) }} />
                    <form action={deleteItineraryAction}>
                      <input type="hidden" name="id" value={saved.id} />
                      <SubmitButton variant="ghost" size="sm" pendingLabel="Deleting…" confirm={`Delete “${saved.title}”? This cannot be undone.`}>
                        <Trash2 className="size-4 text-danger" aria-hidden />
                        <span className="sr-only">Delete {saved.title}</span>
                      </SubmitButton>
                    </form>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
