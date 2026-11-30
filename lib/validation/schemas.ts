import { z } from "zod";
import { LIMITS } from "@/data/pricing";
import { nodes } from "@/data/roads";

// Every piece of input that reaches the server is parsed by one of these
// schemas, whether it arrives through a Route Handler or a Server Action.

const REGIONS = ["gilgit-baltistan", "khyber-pakhtunkhwa", "azad-kashmir", "galiyat"] as const;
const DIFFICULTIES = ["easy", "moderate", "challenging"] as const;
const TIERS = ["economy", "standard", "premium"] as const;
const NODE_IDS = nodes.map((n) => n.id);

const trimmed = (max: number) => z.string().trim().min(1, "This field is required.").max(max, `Keep it under ${max} characters.`);
const email = z.string().trim().toLowerCase().min(1, "Enter your email address.").pipe(z.email("Enter a valid email address.")).pipe(z.string().max(120));
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date.");
const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id.");
const month = z.coerce.number().int().min(1).max(12);

export const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(72, "Use at most 72 characters.")
  .regex(/[a-z]/, "Add a lowercase letter.")
  .regex(/[A-Z]/, "Add an uppercase letter.")
  .regex(/\d/, "Add a number.");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password.").max(72),
});

export const registerSchema = z
  .object({
    name: trimmed(60).min(3, "Enter your full name."),
    email,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, { path: ["confirmPassword"], message: "The passwords do not match." });

export const profileSchema = z.object({ name: trimmed(60).min(3, "Enter your full name.") });

export const changePasswordSchema = z
  .object({ currentPassword: z.string().min(1, "Enter your current password."), password: passwordSchema, confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, { path: ["confirmPassword"], message: "The passwords do not match." });

const stringList = (maxItems: number, maxLength: number) =>
  z.array(z.string().trim().min(1).max(maxLength)).max(maxItems);

export const destinationSchema = z
  .object({
    name: trimmed(80).min(2, "Enter a name."),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes, e.g. hunza-valley.")
      .max(60),
    aliases: stringList(12, 60).default([]),
    region: z.enum(REGIONS, "Choose a region."),
    nodeId: z.enum(NODE_IDS as [string, ...string[]], "Choose the nearest town on the road map."),
    lat: z.coerce.number().min(23, "Latitude must be inside Pakistan.").max(38, "Latitude must be inside Pakistan."),
    lng: z.coerce.number().min(60, "Longitude must be inside Pakistan.").max(78, "Longitude must be inside Pakistan."),
    altitudeM: z.coerce.number().int().min(0).max(8700, "Altitude must be below 8,700 m."),
    difficulty: z.enum(DIFFICULTIES, "Choose a difficulty."),
    familyFriendly: z.coerce.boolean().default(false),
    tags: stringList(10, 30).default([]),
    bestMonths: z.array(month).min(1, "Pick at least one best month."),
    openMonths: z.array(month).min(1, "Pick at least one open month."),
    closureNote: z.string().trim().max(200).optional(),
    recommendedNights: z.coerce.number().int().min(0).max(LIMITS.maxNightsPerStop),
    costEconomy: z.coerce.number().int().min(500, "Enter a price in PKR.").max(500_000),
    costStandard: z.coerce.number().int().min(500, "Enter a price in PKR.").max(500_000),
    costPremium: z.coerce.number().int().min(500, "Enter a price in PKR.").max(500_000),
    network: trimmed(160),
    summary: trimmed(160).min(20, "Write at least 20 characters."),
    description: trimmed(1500).min(40, "Write at least 40 characters."),
    highlights: stringList(8, 120).min(1, "Add at least one highlight."),
    thingsToDo: stringList(8, 120).default([]),
    tips: stringList(8, 200).default([]),
    permitNote: z.string().trim().max(300).optional(),
    sources: z.array(z.url("Sources must be links.").max(300)).max(6).default([]),
    photoSrc: z
      .string()
      .trim()
      .max(300)
      .regex(/^\/(images\/|api\/images\/)[\w./-]+$/, "Upload a photo or use a path under /images/.")
      .optional(),
    photoAlt: z.string().trim().max(200).optional(),
    photoAuthor: z.string().trim().max(120).optional(),
    photoLicence: z.string().trim().max(60).optional(),
    photoSourceUrl: z.union([z.url().max(300), z.literal("")]).optional(),
    published: z.coerce.boolean().default(true),
  })
  .refine((v) => v.bestMonths.every((m) => v.openMonths.includes(m)), {
    path: ["bestMonths"],
    message: "Every best month must also be an open month.",
  })
  .refine((v) => v.costEconomy <= v.costStandard && v.costStandard <= v.costPremium, {
    path: ["costStandard"],
    message: "Prices must go up from economy to premium.",
  });

export type DestinationInput = z.infer<typeof destinationSchema>;

export const destinationListQuerySchema = z.object({
  q: z.string().trim().max(60).optional(),
  region: z.enum(REGIONS).optional(),
  difficulty: z.enum(DIFFICULTIES).optional(),
  month: month.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

const stopSchema = z.object({
  slug: z.string().trim().min(1).max(60),
  nights: z.coerce.number().int().min(0).max(LIMITS.maxNightsPerStop),
});

export const itinerarySchema = z.object({
  title: trimmed(80),
  startDate: isoDate,
  startCity: z.enum(["islamabad", "lahore"]),
  travellers: z.coerce.number().int().min(1).max(LIMITS.maxTravellers),
  tier: z.enum(TIERS),
  stops: z.array(stopSchema).min(1, "Add at least one stop.").max(LIMITS.maxStops),
});

export type ItineraryInput = z.infer<typeof itinerarySchema>;

export const tripRequestSchema = z.object({
  fullName: trimmed(60).min(3, "Enter your full name.").regex(/^[\p{L} .'-]+$/u, "Use letters only."),
  mobile: z
    .string()
    .transform((v) => v.replace(/[\s-]/g, ""))
    .pipe(z.string().regex(/^(?:\+92|0)3\d{9}$/, "Enter a mobile number like 0300 1234567.")),
  email,
  contactBy: z.enum(["whatsapp", "call", "email"]),
  pickupCity: trimmed(60),
  notes: z.string().trim().max(500, "Keep it under 500 characters.").optional(),
  itineraryId: objectId.optional(),
  trip: itinerarySchema.omit({ title: true }),
});

export type TripRequestInput = z.infer<typeof tripRequestSchema>;

export const quoteSchema = z.object({
  pricePkr: z.coerce.number().int().min(1000, "Enter a price of at least PKR 1,000.").max(50_000_000),
  message: trimmed(800).min(20, "Tell the traveller what is included (at least 20 characters)."),
});

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Choose 1 to 5 stars.").max(5, "Choose 1 to 5 stars."),
  comment: trimmed(600).min(10, "Write at least 10 characters."),
});

export const requestStatusSchema = z.object({ status: z.enum(["NEW", "QUOTED", "ACCEPTED", "CANCELLED", "CLOSED"]) });

export const userAdminSchema = z.object({
  role: z.enum(["USER", "OPERATOR", "ADMIN"]),
  company: z.string().trim().max(80).optional(),
  operatorRegions: z.array(z.enum(REGIONS)).default([]),
});

/** Turn a zod error into { field: message } for forms and API responses. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
