"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole, requireUser } from "@/lib/auth/session";
import { createItinerary, deleteItinerary, updateItinerary } from "@/lib/services/itineraries";
import {
  acceptQuote,
  cancelTripRequest,
  createTripRequest,
  deleteTripRequest,
  setTripRequestStatus,
  submitQuote,
} from "@/lib/services/trip-requests";
import { itinerarySchema, quoteSchema, requestStatusSchema, tripRequestSchema } from "@/lib/validation/schemas";
import { formValues, toFormState, type FormState } from "./form-state";

// Server Actions for itineraries, trip requests and quotes. Each one checks
// the session itself and validates its input with zod before touching the
// database; the services then enforce ownership.

export interface SaveItineraryResult extends FormState {
  id?: string;
}

/** Save the builder's current plan to the signed-in user's account. */
export async function saveItineraryAction(id: string | null, payload: unknown): Promise<SaveItineraryResult> {
  try {
    const actor = await requireUser();
    const input = itinerarySchema.parse(payload);
    const saved = id ? await updateItinerary(actor, id, input) : await createItinerary(actor, input);
    revalidatePath("/dashboard", "layout");
    return { ok: true, id: saved.id, message: id ? "Itinerary updated." : "Itinerary saved to your account." };
  } catch (error) {
    return toFormState(error);
  }
}

export async function deleteItineraryAction(formData: FormData): Promise<void> {
  const actor = await requireUser();
  await deleteItinerary(actor, String(formData.get("id")));
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/itineraries?deleted=1");
}

export interface CreateRequestResult extends FormState {
  id?: string;
  reference?: string;
}

/** Send a trip request. Called from the quote form with the builder's plan. */
export async function createTripRequestAction(payload: unknown): Promise<CreateRequestResult> {
  try {
    const actor = await requireUser();
    const input = tripRequestSchema.parse(payload);
    const request = await createTripRequest(actor, input);
    revalidatePath("/dashboard", "layout");
    return { ok: true, id: request.id, reference: request.reference };
  } catch (error) {
    return toFormState(error);
  }
}

export async function cancelTripRequestAction(formData: FormData): Promise<void> {
  const actor = await requireUser();
  const id = String(formData.get("id"));
  await cancelTripRequest(actor, id);
  revalidatePath("/dashboard", "layout");
  redirect(`/dashboard/requests/${id}`);
}

export async function acceptQuoteAction(formData: FormData): Promise<void> {
  const actor = await requireUser();
  const id = String(formData.get("requestId"));
  await acceptQuote(actor, id, String(formData.get("quoteId")));
  revalidatePath("/dashboard", "layout");
  redirect(`/dashboard/requests/${id}`);
}

/** Operator: send or update a quote. */
export async function submitQuoteAction(requestId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  try {
    const actor = await requireRole("OPERATOR");
    const input = quoteSchema.parse(Object.fromEntries(formData));
    await submitQuote(actor, requestId, input);
  } catch (error) {
    return toFormState(error, values);
  }
  revalidatePath("/operator", "layout");
  return { ok: true, message: "Your quote was sent to the traveller." };
}

/** Admin: change a request's status. */
export async function setRequestStatusAction(formData: FormData): Promise<void> {
  const actor = await requireRole("ADMIN");
  const { status } = requestStatusSchema.parse({ status: formData.get("status") });
  await setTripRequestStatus(actor, String(formData.get("id")), status);
  revalidatePath("/admin", "layout");
}

export async function deleteTripRequestAction(formData: FormData): Promise<void> {
  const actor = await requireRole("ADMIN");
  await deleteTripRequest(actor, String(formData.get("id")));
  revalidatePath("/admin", "layout");
  redirect("/admin/requests?deleted=1");
}
