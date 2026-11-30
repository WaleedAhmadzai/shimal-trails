import type { Metadata } from "next";
import { MapPinned, MessageSquareQuote, Star, Users } from "lucide-react";
import { Button } from "@/components/common/Button";
import { RequestCard } from "@/components/dashboard/RequestViews";
import { Card, PageHeader, STATUS_LABELS, StatCard } from "@/components/dashboard/ui";
import { requirePageUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { listTripRequests } from "@/lib/services/trip-requests";
import type { TripRequestStatus } from "@/types";

export const metadata: Metadata = { title: "Admin overview" };

const STATUSES: TripRequestStatus[] = ["NEW", "QUOTED", "ACCEPTED", "CANCELLED", "CLOSED"];

export default async function AdminPage() {
  const admin = await requirePageUser("/admin", "ADMIN");
  const [users, operators, destinations, drafts, reviews, byStatus, requests] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: "OPERATOR" } }),
    prisma.destination.count(),
    prisma.destination.count({ where: { published: false } }),
    prisma.review.count(),
    prisma.tripRequest.groupBy({ by: ["status"], _count: true }),
    listTripRequests(admin),
  ]);
  const countFor = (status: TripRequestStatus) => byStatus.find((row) => row.status === status)?._count ?? 0;
  const total = requests.length;

  return (
    <div className="space-y-12">
      <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Destinations" value={destinations} icon={MapPinned} href="/admin/destinations" note={drafts ? `${drafts} unpublished` : "All published"} />
        <StatCard label="Trip requests" value={total} icon={MessageSquareQuote} href="/admin/requests" tone="apricot" note={`${countFor("NEW")} waiting for quotes`} />
        <StatCard label="Users" value={users} icon={Users} href="/admin/users" tone="glacier" note={`${operators} operators`} />
        <StatCard label="Reviews" value={reviews} icon={Star} href="/admin/reviews" tone="ink" />
      </section>

      <section className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
        <div>
          <PageHeader title="Latest requests" action={<Button href="/admin/requests" variant="outline" size="sm">All requests</Button>} />
          <ul className="space-y-3">
            {requests.slice(0, 4).map((request) => (
              <li key={request.id}>
                <RequestCard request={request} href={`/admin/requests?open=${request.id}#r-${request.id}`} showOwner />
              </li>
            ))}
          </ul>
        </div>
        <Card>
          <h3 className="font-sans text-base font-medium">Requests by status</h3>
          <ul className="mt-4 space-y-3">
            {STATUSES.map((status) => {
              const count = countFor(status);
              return (
                <li key={status}>
                  <div className="flex justify-between text-sm">
                    <span>{STATUS_LABELS[status]}</span>
                    <span className="tabular font-mono">{count}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-paper-2">
                    <div className="h-full rounded-full bg-pine" style={{ width: `${total ? (count / total) * 100 : 0}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      </section>
    </div>
  );
}
