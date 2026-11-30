"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/auth";
import { homeForRole } from "@/auth.config";
import { prisma } from "@/lib/prisma";
import { registerUser } from "@/lib/services/users";
import { loginSchema, registerSchema } from "@/lib/validation/schemas";
import { formValues, toFormState, type FormState } from "./form-state";

/**
 * Only allow redirects to pages on this site. An attacker could otherwise
 * send a link like /login?callbackUrl=https://evil.example and bounce the
 * user there after a real sign-in (an "open redirect").
 */
function safeCallback(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  return value;
}

async function destinationAfterLogin(email: string, callbackUrl: string | null) {
  const user = await prisma.user.findUnique({ where: { email }, select: { role: true } });
  const home = homeForRole(user?.role);
  if (!callbackUrl) return home;
  // Do not send a traveller to an area they will only be refused from.
  if (callbackUrl.startsWith("/admin") && user?.role !== "ADMIN") return home;
  if (callbackUrl.startsWith("/operator") && user?.role === "USER") return home;
  return callbackUrl;
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return toFormState(parsed.error, values);

  try {
    await signIn("credentials", { ...parsed.data, redirect: false });
  } catch (error) {
    if (error instanceof AuthError) {
      // One message for "no such account" and "wrong password", so the form
      // does not reveal which emails are registered.
      return { ok: false, message: "The email or password is incorrect.", values };
    }
    return toFormState(error, values);
  }
  redirect(await destinationAfterLogin(parsed.data.email, safeCallback(formData.get("callbackUrl"))));
}

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return toFormState(parsed.error, values);

  try {
    await registerUser(parsed.data);
    await signIn("credentials", { email: parsed.data.email, password: parsed.data.password, redirect: false });
  } catch (error) {
    if (error instanceof AuthError) return { ok: false, message: "Your account was created. Please sign in.", values };
    return toFormState(error, values);
  }
  redirect(safeCallback(formData.get("callbackUrl")) ?? "/dashboard");
}

export async function googleSignInAction(formData: FormData) {
  await signIn("google", { redirectTo: safeCallback(formData.get("callbackUrl")) ?? "/dashboard" });
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
