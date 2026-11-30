"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { BookmarkCheck, BookmarkPlus, Loader2 } from "lucide-react";
import { Button } from "@/components/common/Button";
import { useItinerary } from "@/context/ItineraryProvider";
import { useToast } from "@/context/ToastProvider";
import { saveItineraryAction } from "@/lib/actions/trips";

export interface SaveItineraryPanelProps {
  signedIn: boolean;
}

/**
 * Client Component: saves the builder's plan to the signed-in user's
 * account by calling a Server Action. The title is a controlled input.
 */
export function SaveItineraryPanel({ signedIn }: SaveItineraryPanelProps) {
  const { itinerary, savedId, title, setTitle, markSaved } = useItinerary();
  const { notify } = useToast();
  const pathname = usePathname();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (!signedIn) {
    return (
      <section aria-label="Save itinerary" className="rounded-3xl border border-dashed border-line-strong bg-snow/70 p-5">
        <h2 className="flex items-center gap-2 font-sans text-base font-medium">
          <BookmarkPlus className="size-4 text-pine" aria-hidden /> Keep this plan
        </h2>
        <p className="mt-1 text-sm text-muted">Sign in to save it to your account and request quotes.</p>
        <div className="mt-4 flex gap-2">
          <Button href={`/login?callbackUrl=${encodeURIComponent(pathname)}`} size="sm" variant="pine">Sign in</Button>
          <Button href={`/register?callbackUrl=${encodeURIComponent(pathname)}`} size="sm" variant="outline">Create account</Button>
        </div>
      </section>
    );
  }

  const save = (asNew: boolean) => {
    const name = title.trim();
    if (name.length === 0) {
      setError("Give your itinerary a name.");
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await saveItineraryAction(asNew ? null : savedId, { ...itinerary, title: name });
      if (result.ok && result.id) {
        markSaved(result.id, name);
        notify(result.message ?? "Saved", { label: "View", href: `/dashboard/itineraries/${result.id}` });
      } else {
        setError(result.fields?.title ?? result.fields?.stops ?? result.message ?? "We could not save your itinerary.");
      }
    });
  };

  return (
    <section aria-label="Save itinerary" className="rounded-3xl border border-line bg-snow p-5">
      <h2 className="flex items-center gap-2 font-sans text-base font-medium">
        {savedId ? <BookmarkCheck className="size-4 text-pine" aria-hidden /> : <BookmarkPlus className="size-4 text-pine" aria-hidden />}
        {savedId ? "Saved to your account" : "Save to your account"}
      </h2>
      <label htmlFor="itinerary-title" className="mt-3 block text-xs font-medium text-ink-2">
        Itinerary name
      </label>
      <input
        id="itinerary-title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={80}
        placeholder="e.g. Hunza in October"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "itinerary-title-error" : undefined}
        className="mt-1.5 h-11 w-full rounded-full border border-line-strong bg-snow px-4 text-sm outline-none transition hover:border-pine/60 focus:border-pine focus:ring-4 focus:ring-pine/10"
      />
      {error && (
        <p id="itinerary-title-error" role="alert" className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button size="sm" variant="pine" onClick={() => save(false)} disabled={isPending}>
          {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
          {savedId ? "Save changes" : "Save itinerary"}
        </Button>
        {savedId && (
          <Button size="sm" variant="outline" onClick={() => save(true)} disabled={isPending}>
            Save as new
          </Button>
        )}
        <Link href="/dashboard/itineraries" className="ml-auto text-sm text-pine underline-offset-4 hover:underline">
          My itineraries
        </Link>
      </div>
    </section>
  );
}
