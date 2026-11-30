import Link from "next/link";
import { Star, Trash2 } from "lucide-react";
import { deleteReviewAction } from "@/lib/actions/account";
import type { Actor } from "@/lib/auth/session";
import type { ReviewView } from "@/lib/services/reviews";
import { cn } from "@/lib/utils";
import { ReviewForm } from "./ReviewForm";

export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={cn("inline-flex gap-0.5", className)} role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={cn("size-4", n <= Math.round(rating) ? "fill-apricot-bright stroke-apricot-bright" : "stroke-line-strong")} aria-hidden />
      ))}
    </span>
  );
}

export interface ReviewsProps {
  destinationId: string;
  destinationSlug: string;
  destinationName: string;
  reviews: ReviewView[];
  /** The signed-in user, or null. Read on the server. */
  viewer: Actor | null;
}

/**
 * Server Component: reviews are read from the database and rendered on the
 * server. Only the form and the delete button involve the browser.
 */
export function Reviews({ destinationId, destinationSlug, destinationName, reviews, viewer }: ReviewsProps) {
  const average = reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;
  const mine = viewer ? reviews.find((r) => r.userId === viewer.id) : undefined;

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_24rem] lg:items-start">
      <div>
        <div className="flex flex-wrap items-end gap-4">
          <p className="tabular font-display text-6xl leading-none">{reviews.length ? average.toFixed(1) : "–"}</p>
          <div className="pb-1">
            <Stars rating={average} />
            <p className="mt-1 text-sm text-muted">
              {reviews.length === 0 ? "No reviews yet" : `${reviews.length} ${reviews.length === 1 ? "review" : "reviews"} from travellers`}
            </p>
          </div>
        </div>

        {reviews.length === 0 ? (
          <p className="mt-8 rounded-3xl border border-dashed border-line-strong bg-snow/60 p-6 text-muted">
            Been to {destinationName}? Be the first to tell other travellers what it was like.
          </p>
        ) : (
          <ul className="mt-8 space-y-4">
            {reviews.map((review) => (
              <li key={review.id} className="rounded-3xl border border-line bg-snow p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span aria-hidden className="grid size-10 place-items-center rounded-full bg-pine text-sm font-semibold text-snow">
                      {review.userName.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <p className="text-sm font-medium">{review.userName}</p>
                      <p className="text-xs text-muted">
                        {new Date(review.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                    </div>
                  </div>
                  <Stars rating={review.rating} />
                </div>
                <p className="mt-3 leading-relaxed text-ink-2">{review.comment}</p>
                {/* The button is only a convenience: the Server Action checks ownership again. */}
                {viewer && (viewer.id === review.userId || viewer.role === "ADMIN") && (
                  <form action={deleteReviewAction} className="mt-3">
                    <input type="hidden" name="id" value={review.id} />
                    <button type="submit" className="inline-flex items-center gap-1.5 text-xs font-medium text-danger underline-offset-4 hover:underline">
                      <Trash2 className="size-3.5" aria-hidden />
                      {viewer.id === review.userId ? "Delete my review" : "Remove (admin)"}
                    </button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <aside className="rounded-3xl border border-line bg-snow p-6 lg:sticky lg:top-24">
        <h3 className="font-sans text-base font-medium">{mine ? "Update your review" : "Write a review"}</h3>
        {viewer ? (
          <ReviewForm destinationId={destinationId} slug={destinationSlug} current={mine ? { rating: mine.rating, comment: mine.comment } : undefined} />
        ) : (
          <>
            <p className="mt-2 text-sm text-muted">Sign in to share your experience with other travellers.</p>
            <Link
              href={`/login?callbackUrl=${encodeURIComponent(`/destinations/${destinationSlug}`)}`}
              className="mt-4 inline-flex h-10 items-center rounded-full bg-pine px-5 text-sm font-medium text-snow hover:bg-pine-deep"
            >
              Sign in to review
            </Link>
          </>
        )}
      </aside>
    </div>
  );
}
