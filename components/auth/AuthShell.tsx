import Image from "next/image";
import { CalendarRange, Mountain, Wallet } from "lucide-react";
import { Logo } from "@/components/common/Logo";

export interface AuthShellProps {
  title: React.ReactNode;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}

const POINTS = [
  { icon: CalendarRange, text: "Save itineraries and pick them up on any device" },
  { icon: Wallet, text: "Get real quotes from local operators" },
  { icon: Mountain, text: "Keep a list of the places you want to see" },
];

/** Two-column frame shared by the login and register pages. */
export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative isolate hidden overflow-hidden bg-pine-deep text-snow lg:flex lg:flex-col lg:justify-between lg:p-12 lg:pt-28">
        <Image
          src="/images/destinations/hunza-khunjerab.jpg"
          alt="Hunza Valley terraces and peaks seen from Eagle's Nest"
          fill
          priority
          sizes="50vw"
          className="-z-20 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-pine-deep via-pine-deep/60 to-ink/50" />
        <Logo tone="light" />
        <div>
          <p className="max-w-md font-display text-5xl leading-[1.02]">
            The North, <em className="text-apricot-soft">planned</em> properly.
          </p>
          <ul className="mt-8 space-y-4">
            {POINTS.map((point) => (
              <li key={point.text} className="flex items-center gap-3 text-sm text-snow/85">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-snow/10 ring-1 ring-snow/20">
                  <point.icon className="size-4" aria-hidden />
                </span>
                {point.text}
              </li>
            ))}
          </ul>
          <p className="mt-10 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-snow/50">
            Hunza Valley · 2,500 m · photo: Alllexxxis, CC BY-SA 4.0
          </p>
        </div>
      </aside>

      <section className="flex items-center justify-center px-5 pb-16 pt-28 sm:px-10">
        <div className="w-full max-w-md animate-rise">
          <h1 className="text-5xl leading-[1.02]">{title}</h1>
          <p className="mt-3 text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-8 text-sm text-muted">{footer}</div>
        </div>
      </section>
    </div>
  );
}
