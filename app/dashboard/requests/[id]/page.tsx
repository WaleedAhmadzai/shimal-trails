import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ChevronLeft } from "lucide-react";
import { RequestSummary } from "@/components/dashboard/RequestViews";
import { Card, StatusBadge } from "@/components/dashboard/ui";
import { SubmitButton } from "@/components/forms/SubmitButton";
import { acceptQuoteAction, cancelTripRequestAction } from "@/lib/actions/trips";
import { requirePageUser } from "@/lib/auth/session";
import { orNotFound } from "@/lib/page-guards";
import { getTripRequest } from "@/lib/services/trip-requests";
import { cn, formatPkr } from "@/lib/utils";

export const metadata: Metadata = { title: "Trip request" };

type Props = { params: Promise<{ id: string }> };

/**
 * Server Component. Scoped to the signed-in user's own requests: another
 * user's request id in the URL gives the 404 page, never their data.
 */
export default async function RequestDetailPage({ params }: Props) {
  const { id } = await params;
  const user = await requirePageUser(`/dashboard/requests/${id}`);
  const request = await orNotFound(getTripRequest({ ...user, role: "USER" }, id));
  const open = request.status === "NEW" || request.status === "QUOTED";

  return (
    <>
      <Link href="/dashboard/requests" className="mb-6 inline-flex items-center gap-1 text-sm text-pine underline-offset-4 hover:underline">
        <ChevronLeft className="size-4" aria-hidden /> All requests
      </Link>
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <h2 className="text-5xl leading-tight">Request <span className="font-mono text-3xl text-muted">{request.reference}</span></h2>
        <StatusBadge status={request.status} />
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_26rem] lg:items-start">
        <RequestSummary request={request} />

        <aside className="space-y-4 lg:sticky lg:top-24">
          <Card>
            <h3 className="font-sans text-base font-medium">Quotes from operators</h3>
            {request.quotes.length === 0 ? (
              <p className="mt-2 text-sm text-muted">
                No quotes yet. Operators who work in your regions can see this request and usually reply within a day.
              </p>
            ) : (
              <ul className="mt-4 space-y-4">
                {request.quotes.map((quote) => (
                  <li
                    key={quote.id}
                    className={cn(
                      "rounded-2xl border p-4",
                      quote.status === "ACCEPTED" ? "border-pine bg-pine-soft/50" : quote.status === "REJECTED" ? "border-line opacity-60" : "border-line",
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium">{quote.company ?? quote.operatorName}</p>
                        <p className="text-xs text-muted">{quote.operatorName}</p>
                      </div>
                      <p className="tabular font-display text-2xl">{formatPkr(quote.pricePkr)}</p>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-ink-2">{quote.message}</p>
                    {quote.status === "ACCEPTED" && (
                      <p className="mt-3 flex items-center gap-1.5 text-sm font-medium text-pine">
                        <CheckCircle2 className="size-4" aria-hidden /> You accepted this quote. The operator will contact you.
                      </p>
                    )}
                    {quote.status === "REJECTED" && <p className="mt-3 text-xs text-muted">Not selected</p>}
                    {quote.status === "PENDING" && request.status === "QUOTED" && (
                      <form action={acceptQuoteAction} className="mt-4">
                        <input type="hidden" name="requestId" value={request.id} />
                        <input type="hidden" name="quoteId" value={quote.id} />
                        <SubmitButton variant="pine" size="sm" pendingLabel="Accepting…" confirm="Accept this quote? Your phone and email will be shared with this operator.">
                          Accept this quote
                        </SubmitButton>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {open && (
            <Card>
              <h3 className="font-sans text-base font-medium">Changed your plans?</h3>
              <p className="mt-1 text-sm text-muted">Cancelling tells operators to stop working on quotes.</p>
              <form action={cancelTripRequestAction} className="mt-4">
                <input type="hidden" name="id" value={request.id} />
                <SubmitButton variant="outline" size="sm" pendingLabel="Cancelling…" confirm="Cancel this request?">
                  Cancel request
                </SubmitButton>
              </form>
            </Card>
          )}
        </aside>
      </div>
    </>
  );
}
