import type { Itinerary } from "@/types";
import { estimateCost } from "./cost";
import { buildTripPlan, type Catalog } from "./days";
import { checkTrip } from "./warnings";

export * from "./cost";
export * from "./days";
export * from "./roads";
export * from "./share";
export * from "./warnings";

/** Everything the builder shows, computed from the itinerary in one call. */
export function planTrip(itinerary: Itinerary, catalog: Catalog, today?: string) {
  const plan = buildTripPlan(itinerary, catalog);
  return {
    plan,
    cost: estimateCost(itinerary, plan),
    warnings: checkTrip(itinerary, plan, today),
  };
}
