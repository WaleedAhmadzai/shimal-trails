import type { Metadata } from "next";
import Link from "next/link";
import { googleEnabled } from "@/auth";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Shimal Trails to save itineraries, favourites and trip requests.",
};

type Props = { searchParams: Promise<{ callbackUrl?: string; error?: string }> };

/** Only local paths are passed on, so the login page cannot be used to redirect elsewhere. */
function localPath(value: string | undefined) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : undefined;
}

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams;
  const callbackUrl = localPath(params.callbackUrl);
  return (
    <AuthShell
      title={<>Welcome <em>back</em></>}
      subtitle={callbackUrl ? "Sign in to continue to the page you asked for." : "Sign in to your trips, favourites and quotes."}
      footer={
        <p>
          New here?{" "}
          <Link href={callbackUrl ? `/register?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/register"} className="font-medium text-pine underline-offset-4 hover:underline">
            Create an account
          </Link>
        </p>
      }
    >
      {params.error && (
        <p role="alert" className="mb-5 rounded-2xl bg-danger-soft px-4 py-3 text-sm text-danger">
          We could not sign you in. Please try again.
        </p>
      )}
      <LoginForm callbackUrl={callbackUrl} googleEnabled={googleEnabled} />
      <details className="mt-6 rounded-2xl border border-dashed border-line-strong bg-snow/60 px-4 py-3 text-sm">
        <summary className="cursor-pointer font-medium">Demo accounts</summary>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 font-mono text-xs text-ink-2">
          <dt className="font-sans text-muted">Admin</dt><dd>admin@shimaltrails.test · Admin@123</dd>
          <dt className="font-sans text-muted">Traveller</dt><dd>user@shimaltrails.test · User@123</dd>
          <dt className="font-sans text-muted">Operator</dt><dd>operator@shimaltrails.test · Operator@123</dd>
        </dl>
      </details>
    </AuthShell>
  );
}
