"use client";

import { Button } from "@/components/common/Button";

export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="rounded-3xl border border-line bg-snow p-8">
      <p className="font-mono text-xs tracking-[0.3em] text-apricot">SOMETHING WENT WRONG</p>
      <h2 className="mt-3 text-4xl">We could not load this page.</h2>
      <p className="mt-2 text-muted">
        Your data is safe. Please try again.
        {error.digest && <span className="mt-1 block font-mono text-xs">Reference: {error.digest}</span>}
      </p>
      <div className="mt-6 flex gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button href="/dashboard" variant="outline">Back to overview</Button>
      </div>
    </div>
  );
}
