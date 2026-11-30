import type { Metadata } from "next";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/dashboard/ui";
import { SubmitButton } from "@/components/forms/SubmitButton";
import { Stars } from "@/components/reviews/Reviews";
import { deleteReviewAction } from "@/lib/actions/account";
import { requirePageUser } from "@/lib/auth/session";
import { listAllReviews } from "@/lib/services/reviews";

export const metadata: Metadata = { title: "Moderate reviews" };

export default async function AdminReviewsPage() {
  await requirePageUser("/admin/reviews", "ADMIN");
  const reviews = await listAllReviews();

  return (
    <>
      <PageHeader title="Reviews" description="Remove reviews that are spam or abusive." />
      {reviews.length === 0 ? (
        <EmptyState title="No reviews yet" description="Reviews from travellers will appear here." />
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {reviews.map((review) => (
            <li key={review.id} className="flex flex-col rounded-3xl border border-line bg-snow p-5 shadow-soft">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Link href={`/destinations/${review.destinationSlug}`} className="font-medium hover:text-pine hover:underline">
                    {review.destinationName}
                  </Link>
                  <p className="text-xs text-muted">
                    by {review.userName} · {new Date(review.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                </div>
                <Stars rating={review.rating} />
              </div>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-2">{review.comment}</p>
              <form action={deleteReviewAction} className="mt-3 flex justify-end">
                <input type="hidden" name="id" value={review.id} />
                <SubmitButton variant="ghost" size="sm" pendingLabel="Removing…" confirm="Remove this review?">
                  <Trash2 className="size-4 text-danger" aria-hidden />
                  <span className="text-danger">Remove</span>
                </SubmitButton>
              </form>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
