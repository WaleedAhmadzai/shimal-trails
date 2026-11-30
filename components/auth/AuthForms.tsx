"use client";

import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import { Field, FormAlert } from "@/components/forms/Field";
import { SubmitButton } from "@/components/forms/SubmitButton";
import { googleSignInAction, loginAction, registerAction } from "@/lib/actions/auth";
import { EMPTY_STATE } from "@/lib/actions/form-state";

// Client Components: useActionState connects each form to its Server
// Action and gives back the action's result (messages and field errors),
// so the form can show feedback without a page reload.

export interface AuthFormProps {
  /** Where to go after signing in (already checked to be a local path). */
  callbackUrl?: string;
  googleEnabled: boolean;
}

function GoogleButton({ callbackUrl }: { callbackUrl?: string }) {
  return (
    <>
      <div className="my-6 flex items-center gap-4 text-xs uppercase tracking-[0.16em] text-muted">
        <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
      </div>
      <form action={googleSignInAction}>
        {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}
        <button
          type="submit"
          className="flex h-12 w-full items-center justify-center gap-3 rounded-full border border-line-strong bg-snow text-sm font-medium transition hover:border-pine hover:bg-pine-soft"
        >
          <span aria-hidden className="grid size-6 place-items-center rounded-full bg-ink text-xs font-bold text-snow">G</span>
          Continue with Google
        </button>
      </form>
    </>
  );
}

export function LoginForm({ callbackUrl, googleEnabled }: AuthFormProps) {
  const [state, action] = useActionState(loginAction, EMPTY_STATE);
  return (
    <>
      <form action={action} className="space-y-5" noValidate>
        {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}
        <FormAlert state={state} />
        <Field label="Email" name="email" type="email" autoComplete="email" required defaultValue={state.values?.email} error={state.fields?.email} placeholder="you@example.com" />
        <Field label="Password" name="password" type="password" autoComplete="current-password" required error={state.fields?.password} />
        <SubmitButton size="lg" variant="accent" className="w-full" pendingLabel="Signing in…">
          Sign in <ArrowRight className="size-4" aria-hidden />
        </SubmitButton>
      </form>
      {googleEnabled && <GoogleButton callbackUrl={callbackUrl} />}
    </>
  );
}

export function RegisterForm({ callbackUrl, googleEnabled }: AuthFormProps) {
  const [state, action] = useActionState(registerAction, EMPTY_STATE);
  return (
    <>
      <form action={action} className="space-y-5" noValidate>
        {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}
        <FormAlert state={state} />
        <Field label="Full name" name="name" autoComplete="name" required defaultValue={state.values?.name} error={state.fields?.name} placeholder="Ayesha Khan" />
        <Field label="Email" name="email" type="email" autoComplete="email" required defaultValue={state.values?.email} error={state.fields?.email} placeholder="you@example.com" />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          error={state.fields?.password}
          hint="At least 8 characters, with an uppercase letter, a lowercase letter and a number."
        />
        <Field label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" required error={state.fields?.confirmPassword} />
        <SubmitButton size="lg" variant="accent" className="w-full" pendingLabel="Creating your account…">
          Create account <ArrowRight className="size-4" aria-hidden />
        </SubmitButton>
      </form>
      {googleEnabled && <GoogleButton callbackUrl={callbackUrl} />}
    </>
  );
}
