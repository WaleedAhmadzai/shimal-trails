import type { Metadata } from "next";
import { Clock, MessageCircle, ShieldCheck } from "lucide-react";
import { TripRequestForm } from "@/components/forms/TripRequestForm";
import { requirePageUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Request a quote",
  description:
    "Send your northern Pakistan itinerary to a local operator and get a quote within 24 hours. Free, no obligation.",
};

/**
 * Server Component shell; the form inside is a Client Component. The proxy
 * already sends signed-out visitors to the login page; this check is the
 * second line of defence.
 */
export default async function PlanTripPage() {
  const user = await requirePageUser("/plan-trip");
  return (
    <div className="container-page pt-28 pb-24">
      <header className="mb-10 grid gap-8 lg:grid-cols-[1fr_24rem] lg:items-end">
        <div className="max-w-2xl">
          <p className="eyebrow mb-4 flex items-center gap-2 text-pine">
            <span aria-hidden className="h-0.5 w-6 rounded-full bg-pine" />
            Get a quote
          </p>
          <h1 className="text-5xl leading-[0.98] sm:text-7xl">
            Hand your plan to a <em>local</em>
          </h1>
          <p className="mt-4 text-lg text-muted">
            Tell us how to reach you. Operators from the regions you are visiting reply with a price.
          </p>
        </div>
        <ul className="grid gap-3 text-sm">
          {[
            { icon: Clock, text: "Replies usually within 24 hours" },
            { icon: MessageCircle, text: "Compare quotes in your dashboard" },
            { icon: ShieldCheck, text: "Your contact details stay private until you accept" },
          ].map((item) => (
            <li key={item.text} className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-full bg-pine-soft text-pine">
                <item.icon className="size-4" aria-hidden />
              </span>
              {item.text}
            </li>
          ))}
        </ul>
      </header>
      <TripRequestForm defaults={{ fullName: user.name, email: user.email }} />
    </div>
  );
}
