import type { Metadata } from "next";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { Flash, PageHeader, STATUS_LABELS, StatusBadge, tableClasses as t } from "@/components/dashboard/ui";
import { SubmitButton } from "@/components/forms/SubmitButton";
import { deleteTripRequestAction, setRequestStatusAction } from "@/lib/actions/trips";
import { requirePageUser } from "@/lib/auth/session";
import { listTripRequests } from "@/lib/services/trip-requests";
import { cn, formatDate, formatPkr } from "@/lib/utils";
import type { TripRequestStatus } from "@/types";

export const metadata: Metadata = { title: "Manage trip requests" };

const STATUSES: TripRequestStatus[] = ["NEW", "QUOTED", "ACCEPTED", "CANCELLED", "CLOSED"];

type Props = { searchParams: Promise<{ status?: string; open?: string; deleted?: string }> };

export default async function AdminRequestsPage({ searchParams }: Props) {
  const admin = await requirePageUser("/admin/requests", "ADMIN");
  const params = await searchParams;
  const status = STATUSES.find((s) => s === params.status);
  const requests = await listTripRequests(admin, { status });

  return (
    <>
      <PageHeader title="Trip requests" description="Every request from every traveller. Change a status or remove spam." />
      {params.deleted && <Flash>Request deleted.</Flash>}

      <nav aria-label="Filter by status" className="mb-5 flex flex-wrap gap-2">
        {[undefined, ...STATUSES].map((s) => (
          <Link
            key={s ?? "all"}
            href={s ? `/admin/requests?status=${s}` : "/admin/requests"}
            aria-current={status === s ? "page" : undefined}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm transition",
              status === s ? "border-ink bg-ink text-snow" : "border-line-strong bg-snow hover:border-pine hover:bg-pine-soft",
            )}
          >
            {s ? STATUS_LABELS[s] : "All"}
          </Link>
        ))}
      </nav>

      <div className={t.wrap}>
        <table className={t.table}>
          <thead>
            <tr>
              <th scope="col" className={t.th}>Request</th>
              <th scope="col" className={t.th}>Traveller</th>
              <th scope="col" className={t.th}>Trip</th>
              <th scope="col" className={t.th}>Quotes</th>
              <th scope="col" className={t.th}>Status</th>
              <th scope="col" className={t.th}><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {requests.map((r) => (
              <tr key={r.id} id={`r-${r.id}`} className={cn(t.row, params.open === r.id && "bg-apricot-soft/40")}>
                <td className={t.td}>
                  <span className="font-mono text-xs">{r.reference}</span>
                  <span className="block text-xs text-muted">{new Date(r.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
                </td>
                <td className={t.td}>
                  <span className="font-medium">{r.fullName}</span>
                  <span className="block text-xs text-muted">{r.email}</span>
                </td>
                <td className={t.td}>
                  <span className="block max-w-56 truncate">{r.stops.map((s) => s.name).join(" · ")}</span>
                  <span className="block text-xs text-muted">{formatDate(r.startDate)} · {r.days} days · est. {formatPkr(r.estimatedTotalPkr)}</span>
                </td>
                <td className={`${t.td} tabular`}>{r.quotes.length}</td>
                <td className={t.td}>
                  <StatusBadge status={r.status} />
                  <form action={setRequestStatusAction} className="mt-2 flex items-center gap-1.5">
                    <input type="hidden" name="id" value={r.id} />
                    <label htmlFor={`status-${r.id}`} className="sr-only">Change status of {r.reference}</label>
                    <select id={`status-${r.id}`} name="status" defaultValue={r.status} className="h-8 rounded-full border border-line-strong bg-snow px-2 text-xs outline-none focus:border-pine">
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                      ))}
                    </select>
                    <SubmitButton variant="outline" size="sm" pendingLabel="…" className="h-8 px-3 text-xs">Set</SubmitButton>
                  </form>
                </td>
                <td className={t.td}>
                  <form action={deleteTripRequestAction} className="flex justify-end">
                    <input type="hidden" name="id" value={r.id} />
                    <SubmitButton variant="ghost" size="sm" pendingLabel="…" confirm={`Delete request ${r.reference} and its quotes?`}>
                      <Trash2 className="size-4 text-danger" aria-hidden />
                      <span className="sr-only">Delete {r.reference}</span>
                    </SubmitButton>
                  </form>
                </td>
              </tr>
            ))}
            {requests.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted">No requests with this status.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
