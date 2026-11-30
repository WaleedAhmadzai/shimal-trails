import { Topography } from "@/components/common/Topography";
import { DashboardNav, type DashboardNavProps } from "./DashboardNav";

export interface AreaShellProps {
  eyebrow: string;
  title: React.ReactNode;
  subtitle: string;
  nav: DashboardNavProps["links"];
  children: React.ReactNode;
}

/** The frame around every signed-in area: a header band, tabs, then the page. */
export function AreaShell({ eyebrow, title, subtitle, nav, children }: AreaShellProps) {
  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-gradient-to-b from-pine-soft/70 to-snow pt-28 pb-8">
        <Topography seed={6} className="text-pine/[0.07]" />
        <div className="container-page relative">
          <p className="eyebrow mb-3 flex items-center gap-2 text-pine">
            <span aria-hidden className="h-0.5 w-6 rounded-full bg-pine" />
            {eyebrow}
          </p>
          <h1 className="text-5xl leading-[0.98] sm:text-6xl">{title}</h1>
          <p className="mt-3 max-w-2xl text-muted">{subtitle}</p>
          <div className="mt-7">
            <DashboardNav links={nav} label={`${eyebrow} sections`} />
          </div>
        </div>
      </section>
      <div className="container-page py-10 sm:py-12">{children}</div>
    </>
  );
}
