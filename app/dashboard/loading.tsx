export default function DashboardLoading() {
  return (
    <div role="status" aria-label="Loading your dashboard" className="space-y-6">
      <div className="h-10 w-64 animate-pulse rounded-full bg-paper-2" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-3xl bg-paper-2" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-3xl bg-paper-2" />
    </div>
  );
}
