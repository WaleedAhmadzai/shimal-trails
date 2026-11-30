import type { Metadata } from "next";
import Link from "next/link";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Flash, PageHeader, tableClasses as t } from "@/components/dashboard/ui";
import { DestinationImage } from "@/components/destinations/DestinationImage";
import { SubmitButton } from "@/components/forms/SubmitButton";
import { getRegion } from "@/data/regions";
import { deleteDestinationAction } from "@/lib/actions/destinations";
import { requirePageUser } from "@/lib/auth/session";
import { listDestinations } from "@/lib/services/destinations";
import { formatAltitude } from "@/lib/utils";

export const metadata: Metadata = { title: "Manage destinations" };

type Props = { searchParams: Promise<{ q?: string; page?: string; saved?: string; deleted?: string }> };

/** Server Component: search and pagination happen in the database query. */
export default async function AdminDestinationsPage({ searchParams }: Props) {
  await requirePageUser("/admin/destinations", "ADMIN");
  const params = await searchParams;
  const q = params.q?.trim().slice(0, 60) || undefined;
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const result = await listDestinations({ q, page, limit: 8, includeUnpublished: true });
  const pageHref = (n: number) => `/admin/destinations?${new URLSearchParams({ ...(q ? { q } : {}), page: String(n) })}`;

  return (
    <>
      <PageHeader
        title="Destinations"
        description={`${result.total} ${result.total === 1 ? "destination" : "destinations"}${q ? ` matching “${q}”` : ""}.`}
        action={
          <Button href="/admin/destinations/new" variant="accent" size="sm">
            <Plus className="size-4" aria-hidden /> New destination
          </Button>
        }
      />
      {params.saved && <Flash>Destination saved.</Flash>}
      {params.deleted && <Flash>Destination deleted.</Flash>}

      <form action="/admin/destinations" method="get" className="relative mb-5 max-w-md" role="search">
        <label htmlFor="admin-q" className="sr-only">Search destinations</label>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
        <input id="admin-q" name="q" defaultValue={q} placeholder="Search by name" className="h-11 w-full rounded-full border border-line-strong bg-snow pl-11 pr-4 text-sm outline-none focus:border-pine focus:ring-4 focus:ring-pine/10" />
      </form>

      <div className={t.wrap}>
        <table className={t.table}>
          <thead>
            <tr>
              <th scope="col" className={t.th}>Destination</th>
              <th scope="col" className={t.th}>Region</th>
              <th scope="col" className={t.th}>Altitude</th>
              <th scope="col" className={t.th}>Status</th>
              <th scope="col" className={t.th}><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {result.items.map((d) => (
              <tr key={d.id} className={t.row}>
                <td className={t.td}>
                  <div className="flex items-center gap-3">
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-ink">
                      <DestinationImage destination={d} sizes="48px" />
                    </div>
                    <div className="min-w-0">
                      <Link href={`/destinations/${d.slug}`} className="block truncate font-medium hover:text-pine hover:underline">{d.name}</Link>
                      <span className="font-mono text-xs text-muted">/{d.slug}</span>
                    </div>
                  </div>
                </td>
                <td className={t.td}>{getRegion(d.region)?.name}</td>
                <td className={`${t.td} tabular`}>{formatAltitude(d.altitudeM)}</td>
                <td className={t.td}>
                  <span className={d.published ? "rounded-full bg-pine-soft px-2.5 py-1 text-xs font-medium text-pine" : "rounded-full bg-paper-2 px-2.5 py-1 text-xs font-medium text-muted"}>
                    {d.published ? "Published" : "Draft"}
                  </span>
                </td>
                <td className={t.td}>
                  <div className="flex justify-end gap-1">
                    <Button href={`/admin/destinations/${d.id}/edit`} variant="ghost" size="sm">
                      <Pencil className="size-4" aria-hidden /> Edit
                    </Button>
                    <form action={deleteDestinationAction}>
                      <input type="hidden" name="id" value={d.id} />
                      <SubmitButton variant="ghost" size="sm" pendingLabel="…" confirm={`Delete ${d.name}? Its reviews and itinerary stops are deleted too.`}>
                        <Trash2 className="size-4 text-danger" aria-hidden />
                        <span className="sr-only">Delete {d.name}</span>
                      </SubmitButton>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {result.items.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted">No destinations match your search.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {result.totalPages > 1 && (
        <nav aria-label="Pages" className="mt-5 flex items-center justify-between text-sm">
          <p className="text-muted">Page {result.page} of {result.totalPages}</p>
          <div className="flex gap-2">
            {result.page > 1 && <Button href={pageHref(result.page - 1)} variant="outline" size="sm">Previous</Button>}
            {result.page < result.totalPages && <Button href={pageHref(result.page + 1)} variant="outline" size="sm">Next</Button>}
          </div>
        </nav>
      )}
    </>
  );
}
