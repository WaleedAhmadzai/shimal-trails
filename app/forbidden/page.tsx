import type { Metadata } from "next";
import { ShieldX } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Topography } from "@/components/common/Topography";

export const metadata: Metadata = {
  title: "Access denied",
  description: "You do not have permission to view this page.",
  robots: { index: false },
};

/** The 403 page: shown when a signed-in user opens an area their role may not use. */
export default function ForbiddenPage() {
  return (
    <section className="relative flex min-h-[85svh] items-center overflow-hidden bg-pine-deep pt-24 text-snow">
      <Topography seed={5} className="text-snow/[0.08]" />
      <div className="container-page relative py-16">
        <p className="flex items-center gap-3 font-mono text-sm tracking-[0.3em] text-apricot-bright">
          <ShieldX className="size-5" aria-hidden /> ERROR 403 · RESTRICTED AREA
        </p>
        <h1 className="mt-6 max-w-3xl text-6xl leading-[0.95] sm:text-8xl">
          This pass is <em>closed</em> to you.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-snow/75">
          You are signed in, but your account does not have permission to open this page. If you think this is a
          mistake, ask an admin to check your role.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button href="/dashboard" variant="accent" size="lg">Go to my dashboard</Button>
          <Button href="/" variant="light" size="lg">Back to home</Button>
        </div>
      </div>
    </section>
  );
}
