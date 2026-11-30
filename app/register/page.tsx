import type { Metadata } from "next";
import Link from "next/link";
import { googleEnabled } from "@/auth";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create a free Shimal Trails account to save itineraries and request quotes from local operators.",
};

type Props = { searchParams: Promise<{ callbackUrl?: string }> };

export default async function RegisterPage({ searchParams }: Props) {
  const { callbackUrl: raw } = await searchParams;
  const callbackUrl = raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : undefined;
  return (
    <AuthShell
      title={<>Start <em>planning</em></>}
      subtitle="A free account keeps your itineraries, favourites and quotes in one place."
      footer={
        <p>
          Already have an account?{" "}
          <Link href={callbackUrl ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/login"} className="font-medium text-pine underline-offset-4 hover:underline">
            Sign in
          </Link>
        </p>
      }
    >
      <RegisterForm callbackUrl={callbackUrl} googleEnabled={googleEnabled} />
    </AuthShell>
  );
}
