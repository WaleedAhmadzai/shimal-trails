"use server";

import { revalidatePath } from "next/cache";
import { requireRole, requireUser } from "@/lib/auth/session";
import { setFavourite } from "@/lib/services/favourites";
import { deleteReview, saveReview } from "@/lib/services/reviews";
import { changePassword, deleteUser, setUserRole, updateProfile } from "@/lib/services/users";
import { changePasswordSchema, profileSchema, reviewSchema, userAdminSchema } from "@/lib/validation/schemas";
import { formValues, toFormState, type FormState } from "./form-state";

export async function updateProfileAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  try {
    const actor = await requireUser();
    await updateProfile(actor, profileSchema.parse(Object.fromEntries(formData)));
  } catch (error) {
    return toFormState(error, values);
  }
  revalidatePath("/", "layout");
  return { ok: true, message: "Your profile was updated.", values };
}

export async function changePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    const actor = await requireUser();
    await changePassword(actor, changePasswordSchema.parse(Object.fromEntries(formData)));
  } catch (error) {
    return toFormState(error);
  }
  return { ok: true, message: "Your password was changed." };
}

/** Save or remove a favourite for the signed-in user. */
export async function toggleFavouriteAction(slug: string, favourite: boolean): Promise<FormState> {
  try {
    const actor = await requireUser();
    await setFavourite(actor, slug, favourite);
  } catch (error) {
    return toFormState(error);
  }
  revalidatePath("/dashboard/favourites");
  return { ok: true };
}

export async function saveReviewAction(destinationId: string, slug: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  try {
    const actor = await requireUser();
    await saveReview(actor, destinationId, reviewSchema.parse(Object.fromEntries(formData)));
  } catch (error) {
    return toFormState(error, values);
  }
  revalidatePath(`/destinations/${slug}`);
  return { ok: true, message: "Thanks! Your review is published." };
}

export async function deleteReviewAction(formData: FormData): Promise<void> {
  const actor = await requireUser();
  const { destinationSlug } = await deleteReview(actor, String(formData.get("id")));
  revalidatePath(`/destinations/${destinationSlug}`);
  revalidatePath("/admin/reviews");
  revalidatePath("/dashboard", "layout");
}

/** Admin: change a user's role (and an operator's company and regions). */
export async function setUserRoleAction(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    const actor = await requireRole("ADMIN");
    const input = userAdminSchema.parse({
      role: formData.get("role"),
      company: String(formData.get("company") ?? "").trim() || undefined,
      operatorRegions: formData.getAll("operatorRegions"),
    });
    await setUserRole(actor, String(formData.get("id")), input);
  } catch (error) {
    return toFormState(error);
  }
  revalidatePath("/admin/users");
  return { ok: true, message: "Saved." };
}

export async function deleteUserAction(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    const actor = await requireRole("ADMIN");
    await deleteUser(actor, String(formData.get("id")));
  } catch (error) {
    return toFormState(error);
  }
  revalidatePath("/admin/users");
  return { ok: true, message: "User deleted." };
}
