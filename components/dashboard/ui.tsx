import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TripRequestStatus } from "@/types";

// Small building blocks shared by the traveller, operator and admin areas.

export interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="text-4xl leading-tight">{title}</h2>
        {description && <p className="mt-1.5 max-w-2xl text-muted">{description}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap gap-2">{action}</div>}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("rounded-3xl border border-line bg-snow p-6 shadow-soft", className)}>{children}</div>;
}

export interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  href?: string;
  tone?: "pine" | "apricot" | "glacier" | "ink";
  note?: string;
}

const STAT_TONES = {
  pine: "bg-pine-soft text-pine",
  apricot: "bg-apricot-soft text-apricot",
  glacier: "bg-glacier-soft text-glacier",
  ink: "bg-paper-2 text-ink",
};

export function StatCard({ label, value, icon: Icon, href, tone = "pine", note }: StatCardProps) {
  const body = (
    <>
      <div className="flex items-center justify-between">
        <span className="eyebrow text-muted">{label}</span>
        <span className={cn("grid size-9 place-items-center rounded-full", STAT_TONES[tone])}>
          <Icon className="size-4" aria-hidden />
        </span>
      </div>
      <p className="tabular mt-4 font-display text-5xl leading-none">{value}</p>
      {note && <p className="mt-2 text-xs text-muted">{note}</p>}
    </>
  );
  const classes = "block rounded-3xl border border-line bg-snow p-5 shadow-soft";
  return href ? (
    <Link href={href} className={cn(classes, "transition duration-300 hover:-translate-y-0.5 hover:border-pine hover:shadow-lift")}>
      {body}
    </Link>
  ) : (
    <div className={classes}>{body}</div>
  );
}

const STATUS_STYLES: Record<TripRequestStatus, { label: string; className: string }> = {
  NEW: { label: "Waiting for quotes", className: "bg-glacier-soft text-glacier" },
  QUOTED: { label: "Quote received", className: "bg-apricot-soft text-apricot" },
  ACCEPTED: { label: "Quote accepted", className: "bg-pine-soft text-pine" },
  CANCELLED: { label: "Cancelled", className: "bg-paper-2 text-muted" },
  CLOSED: { label: "Closed", className: "bg-paper-2 text-muted" },
};

export const STATUS_LABELS = Object.fromEntries(
  Object.entries(STATUS_STYLES).map(([key, value]) => [key, value.label]),
) as Record<TripRequestStatus, string>;

/** Request status as a pill. The text carries the meaning, not only the colour. */
export function StatusBadge({ status }: { status: TripRequestStatus }) {
  const style = STATUS_STYLES[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap", style.className)}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {style.label}
    </span>
  );
}

export function RoleBadge({ role }: { role: "USER" | "OPERATOR" | "ADMIN" }) {
  const styles = { USER: "bg-paper-2 text-ink-2", OPERATOR: "bg-glacier-soft text-glacier", ADMIN: "bg-apricot-soft text-apricot" };
  const labels = { USER: "Traveller", OPERATOR: "Operator", ADMIN: "Admin" };
  return <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-medium", styles[role])}>{labels[role]}</span>;
}

/** A banner for "saved" / "deleted" messages passed in the URL after a redirect. */
export function Flash({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="mb-6 rounded-2xl bg-pine-soft px-4 py-3 text-sm text-pine-deep">
      {children}
    </p>
  );
}

export const tableClasses = {
  wrap: "overflow-x-auto rounded-3xl border border-line bg-snow shadow-soft",
  table: "w-full min-w-[640px] border-collapse text-left text-sm",
  th: "eyebrow border-b border-line bg-paper px-4 py-3 font-normal text-muted",
  td: "border-b border-line px-4 py-3.5 align-middle",
  row: "transition hover:bg-pine-soft/40 [&:last-child>td]:border-b-0",
};
