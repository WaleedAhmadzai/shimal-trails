import { ZodError } from "zod";
import { AppError } from "@/lib/errors";
import { fieldErrors } from "@/lib/validation/schemas";

/** What a Server Action sends back to its form (read with useActionState). */
export interface FormState {
  ok?: boolean;
  message?: string;
  /** Error message per field name. */
  fields?: Record<string, string>;
  /** What the user typed, so the form is not wiped after an error. */
  values?: Record<string, string>;
}

export const EMPTY_STATE: FormState = {};

/** Turn any thrown error into a safe message for the form. */
export function toFormState(error: unknown, values?: Record<string, string>): FormState {
  if (error instanceof ZodError) {
    return { ok: false, message: "Please fix the highlighted fields.", fields: fieldErrors(error), values };
  }
  if (error instanceof AppError) {
    return { ok: false, message: error.fields ? "Please fix the highlighted fields." : error.message, fields: error.fields, values };
  }
  console.error("[action] unexpected error:", error);
  return { ok: false, message: "Something went wrong on our side. Please try again.", values };
}

/** Text fields of a form as a plain object (passwords are never echoed back). */
export function formValues(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && !key.toLowerCase().includes("password") && !key.startsWith("$")) out[key] = value;
  }
  return out;
}
