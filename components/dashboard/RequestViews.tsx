import Link from "next/link";
import { ArrowRight, CalendarDays, Lock, Mail, MapPin, Phone, Users, Wallet } from "lucide-react";
import { TIER_LABELS } from "@/data/pricing";
import { getRegion } from "@/data/regions";
import type { TripRequestView } from "@/lib/services/trip-requests";
import { formatDate, formatPkr } from "@/lib/utils";
import { Card, StatusBadge } from "./ui";

export interface RequestCardProps {
  request: TripRequestView;
  href: string;
  /** Operators and admins see who sent it. */
  showOwner?: boolean;
}

/** One request in a list. */
export function RequestCard({ request, href, showOwner = false }: RequestCardProps) {
  return (
    <Link
      href={href}
      className="group flex flex-col gap-4 rounded-3xl border border-line bg-snow p-5 shadow-soft transition duration-300 hover:-translate-y-0.5 hover:border-pine hover:shadow-lift sm:flex-row sm:items-center"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-muted">{request.reference}</span>
          <StatusBadge status={request.status} />
        </div>
        <p className="mt-2 truncate font-display text-2xl leading-tight">{request.stops.map((s) => s.name).join(" · ")}</p>
        <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
          <span>{formatDate(request.startDate)}</span>
          <span>{request.days} days</span>
          <span>{request.travellers} {request.travellers === 1 ? "traveller" : "travellers"}</span>
          {showOwner && <span>from {request.fullName}</span>}
        </p>
      </div>
      <div className="flex items-center justify-between gap-6 sm:justify-end">
        <p className="text-sm text-muted sm:text-right">
          {request.quotes.length === 0 ? "No quotes yet" : `${request.quotes.length} ${request.quotes.length === 1 ? "quote" : "quotes"}`}
          <span className="tabular block font-medium text-ink">est. {formatPkr(request.estimatedTotalPkr)}</span>
        </p>
        <ArrowRight className="size-5 text-pine transition group-hover:translate-x-1" aria-hidden />
      </div>
    </Link>
  );
}

/** The trip and contact details of one request. */
export function RequestSummary({ request }: { request: TripRequestView }) {
  const facts = [
    { icon: CalendarDays, label: "Starts", value: formatDate(request.startDate) },
    { icon: MapPin, label: "From", value: request.pickupCity },
    { icon: Users, label: "Group", value: `${request.travellers} · ${TIER_LABELS[request.tier]}` },
    { icon: Wallet, label: "Our estimate", value: formatPkr(request.estimatedTotalPkr) },
  ];
  return (
    <div className="space-y-6">
      <Card>
        <dl className="grid grid-cols-2 gap-5 lg:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="eyebrow flex items-center gap-1.5 text-muted">
                <fact.icon className="size-3.5 text-pine" aria-hidden />
                {fact.label}
              </dt>
              <dd className="mt-1.5 font-medium">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card>
        <h3 className="font-sans text-base font-medium">The trip · {request.days} days</h3>
        <ol className="mt-4">
          {request.stops.map((stop, i) => (
            <li key={stop.slug} className="flex items-center justify-between gap-4 border-b border-line py-3 text-sm last:border-0">
              <span className="flex items-center gap-3">
                <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
                <Link href={`/destinations/${stop.slug}`} className="font-medium hover:text-pine hover:underline">
                  {stop.name}
                </Link>
              </span>
              <span className="text-muted">{stop.nights === 0 ? "Day visit" : `${stop.nights} ${stop.nights === 1 ? "night" : "nights"}`}</span>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-xs text-muted">
          Regions: {request.regions.map((r) => getRegion(r)?.name).join(", ")}
        </p>
        {request.notes && (
          <p className="mt-4 rounded-2xl bg-paper p-4 text-sm leading-relaxed text-ink-2">
            <span className="font-medium">Traveller&apos;s note: </span>
            {request.notes}
          </p>
        )}
      </Card>

      <Card>
        <h3 className="font-sans text-base font-medium">Contact</h3>
        <p className="mt-1 text-sm text-muted">{request.fullName} · prefers {request.contactBy}</p>
        {request.mobile && request.email ? (
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex items-center gap-2"><Phone className="size-4 text-pine" aria-hidden /> {request.mobile}</li>
            <li className="flex items-center gap-2"><Mail className="size-4 text-pine" aria-hidden /> {request.email}</li>
          </ul>
        ) : (
          <p className="mt-3 flex items-start gap-2 rounded-2xl bg-warning-soft p-3 text-sm text-warning">
            <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
            The traveller&apos;s phone and email are shared with you once they accept your quote.
          </p>
        )}
      </Card>
    </div>
  );
}
