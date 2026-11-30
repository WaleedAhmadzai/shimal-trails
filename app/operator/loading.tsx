export default function AreaLoading() {
  return (
    <div role="status" aria-label="Loading" className="space-y-6">
      <div className="h-10 w-64 animate-pulse rounded-full bg-paper-2" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-3xl bg-paper-2" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-3xl bg-paper-2" />
    </div>
  );
}
