"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/session";
import { createDestination, deleteDestination, updateDestination } from "@/lib/services/destinations";
import { saveImage } from "@/lib/services/images";
import { destinationSchema } from "@/lib/validation/schemas";
import { formValues, toFormState, type FormState } from "./form-state";

const lines = (value: FormDataEntryValue | null) =>
  String(value ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

const commaList = (value: FormDataEntryValue | null) =>
  String(value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const optional = (value: FormDataEntryValue | null) => String(value ?? "").trim() || undefined;

/** Create (id = null) or update a destination from the admin form. */
export async function saveDestinationAction(id: string | null, _prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  try {
    // The server checks the role itself: hiding the admin menu is not security.
    const actor = await requireRole("ADMIN");

    let photoSrc = optional(formData.get("photoSrc"));
    const file = formData.get("photoFile");
    if (file instanceof File && file.size > 0) photoSrc = (await saveImage(actor, file)).src;

    const input = destinationSchema.parse({
      name: formData.get("name"),
      slug: formData.get("slug"),
      aliases: commaList(formData.get("aliases")),
      region: formData.get("region"),
      nodeId: formData.get("nodeId"),
      lat: formData.get("lat"),
      lng: formData.get("lng"),
      altitudeM: formData.get("altitudeM"),
      difficulty: formData.get("difficulty"),
      familyFriendly: formData.get("familyFriendly") === "on",
      tags: commaList(formData.get("tags")),
      bestMonths: formData.getAll("bestMonths"),
      openMonths: formData.getAll("openMonths"),
      closureNote: optional(formData.get("closureNote")),
      recommendedNights: formData.get("recommendedNights"),
      costEconomy: formData.get("costEconomy"),
      costStandard: formData.get("costStandard"),
      costPremium: formData.get("costPremium"),
      network: formData.get("network"),
      summary: formData.get("summary"),
      description: formData.get("description"),
      highlights: lines(formData.get("highlights")),
      thingsToDo: lines(formData.get("thingsToDo")),
      tips: lines(formData.get("tips")),
      permitNote: optional(formData.get("permitNote")),
      sources: lines(formData.get("sources")),
      photoSrc,
      photoAlt: optional(formData.get("photoAlt")),
      photoAuthor: optional(formData.get("photoAuthor")),
      photoLicence: optional(formData.get("photoLicence")),
      photoSourceUrl: optional(formData.get("photoSourceUrl")),
      published: formData.get("published") === "on",
    });

    if (id) await updateDestination(actor, id, input);
    else await createDestination(actor, input);
  } catch (error) {
    return toFormState(error, {
      ...values,
      bestMonths: formData.getAll("bestMonths").join(","),
      openMonths: formData.getAll("openMonths").join(","),
    });
  }
  revalidatePath("/", "layout");
  redirect("/admin/destinations?saved=1");
}

export async function deleteDestinationAction(formData: FormData): Promise<void> {
  const actor = await requireRole("ADMIN");
  await deleteDestination(actor, String(formData.get("id")));
  revalidatePath("/", "layout");
  redirect("/admin/destinations?deleted=1");
}
