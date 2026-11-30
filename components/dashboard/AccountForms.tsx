"use client";

import { useActionState } from "react";
import { Field, FormAlert } from "@/components/forms/Field";
import { SubmitButton } from "@/components/forms/SubmitButton";
import { changePasswordAction, updateProfileAction } from "@/lib/actions/account";
import { EMPTY_STATE } from "@/lib/actions/form-state";
import { submitQuoteAction } from "@/lib/actions/trips";

// Client Components: each form is wired to a Server Action with
// useActionState, which returns the action's messages and field errors.

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const [state, action] = useActionState(updateProfileAction, EMPTY_STATE);
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormAlert state={state} />
      <Field label="Full name" name="name" required autoComplete="name" defaultValue={state.values?.name ?? name} error={state.fields?.name} />
      <Field label="Email" name="email-display" type="email" value={email} readOnly disabled hint="Your email is your sign-in name and cannot be changed here." />
      <SubmitButton variant="pine">Save profile</SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(changePasswordAction, EMPTY_STATE);
  return (
    // The key resets the (uncontrolled) inputs after a successful change.
    <form action={action} key={state.ok ? "done" : "editing"} className="space-y-5" noValidate>
      <FormAlert state={state} />
      <Field label="Current password" name="currentPassword" type="password" autoComplete="current-password" required error={state.fields?.currentPassword} />
      <Field
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        error={state.fields?.password}
        hint="At least 8 characters, with an uppercase letter, a lowercase letter and a number."
      />
      <Field label="Confirm new password" name="confirmPassword" type="password" autoComplete="new-password" required error={state.fields?.confirmPassword} />
      <SubmitButton variant="pine">Change password</SubmitButton>
    </form>
  );
}

export interface QuoteFormProps {
  requestId: string;
  current?: { pricePkr: number; message: string };
}

export function QuoteForm({ requestId, current }: QuoteFormProps) {
  const [state, action] = useActionState(submitQuoteAction.bind(null, requestId), EMPTY_STATE);
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormAlert state={state} />
      <Field
        label="Your price for the whole group (PKR)"
        name="pricePkr"
        type="number"
        inputMode="numeric"
        min={1000}
        step={500}
        required
        defaultValue={state.values?.pricePkr ?? current?.pricePkr}
        error={state.fields?.pricePkr}
        placeholder="e.g. 415000"
      />
      <Field
        as="textarea"
        label="What is included"
        name="message"
        rows={6}
        required
        maxLength={800}
        defaultValue={state.values?.message ?? current?.message}
        error={state.fields?.message}
        hint="Vehicle, hotels, meals, guide, fees. The traveller sees this next to your price."
      />
      <SubmitButton variant="accent" pendingLabel="Sending…">
        {current ? "Update quote" : "Send quote"}
      </SubmitButton>
    </form>
  );
}
