import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ChevronLeft } from "lucide-react";
import { QuoteForm } from "@/components/dashboard/AccountForms";
import { RequestSummary } from "@/components/dashboard/RequestViews";
import { Card, StatusBadge } from "@/components/dashboard/ui";
import { requirePageUser } from "@/lib/auth/session";
import { orNotFound } from "@/lib/page-guards";
import { getTripRequest } from "@/lib/services/trip-requests";
import { formatPkr } from "@/lib/utils";

export const metadata: Metadata = { title: "Trip request" };

type Props = { params: Promise<{ id: string }> };

/** A request outside the operator's regions gives the 404 page. */
export default async function OperatorRequestPage({ params }: Props) {
  const { id } = await params;
  const user = await requirePageUser(`/operator/requests/${id}`, "OPERATOR", "ADMIN");
  const request = await orNotFound(getTripRequest(user, id));
  const myQuote = request.quotes.find((q) => q.operatorId === user.id);
  const open = request.status === "NEW" || request.status === "QUOTED";

  return (
    <>
      <Link href="/operator" className="mb-6 inline-flex items-center gap-1 text-sm text-pine underline-offset-4 hover:underline">
        <ChevronLeft className="size-4" aria-hidden /> All requests
      </Link>
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <h2 className="text-5xl leading-tight">Request <span className="font-mono text-3xl text-muted">{request.reference}</span></h2>
        <StatusBadge status={request.status} />
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_26rem] lg:items-start">
        <RequestSummary request={request} />
        <aside className="lg:sticky lg:top-24">
          <Card>
            {myQuote?.status === "ACCEPTED" ? (
              <>
                <h3 className="flex items-center gap-2 font-sans text-base font-medium text-pine">
                  <CheckCircle2 className="size-5" aria-hidden /> Your quote was accepted
                </h3>
                <p className="tabular mt-3 font-display text-4xl">{formatPkr(myQuote.pricePkr)}</p>
                <p className="mt-3 text-sm leading-relaxed text-ink-2">{myQuote.message}</p>
                <p className="mt-4 text-sm text-muted">Contact the traveller using the details on this page to confirm the booking.</p>
              </>
            ) : myQuote?.status === "REJECTED" ? (
              <>
                <h3 className="font-sans text-base font-medium">Not selected this time</h3>
                <p className="mt-2 text-sm text-muted">The traveller chose another operator&apos;s quote ({formatPkr(myQuote.pricePkr)} was yours).</p>
              </>
            ) : open && user.role === "OPERATOR" ? (
              <>
                <h3 className="font-sans text-base font-medium">{myQuote ? "Your quote" : "Send a quote"}</h3>
                <p className="mb-5 mt-1 text-sm text-muted">Our estimate for this trip is {formatPkr(request.estimatedTotalPkr)}.</p>
                <QuoteForm requestId={request.id} current={myQuote ? { pricePkr: myQuote.pricePkr, message: myQuote.message } : undefined} />
              </>
            ) : (
              <>
                <h3 className="font-sans text-base font-medium">Closed for quotes</h3>
                <p className="mt-2 text-sm text-muted">
                  {user.role === "ADMIN" ? "Admins can view requests here but only operators send quotes." : "This request is no longer open."}
                </p>
              </>
            )}
          </Card>
        </aside>
      </div>
    </>
  );
}
