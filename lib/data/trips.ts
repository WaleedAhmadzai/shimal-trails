import "server-only";
import { getCatalog } from "@/lib/data/destinations";
import { makeCatalog, planTrip } from "@/lib/itinerary";
import type { SavedItinerary } from "@/lib/services/itineraries";
import type { Itinerary } from "@/types";

/** Work out the days, cost and checks for a saved itinerary, on the server. */
export async function planSaved(saved: SavedItinerary) {
  const itinerary: Itinerary = {
    startDate: saved.startDate,
    startCity: saved.startCity,
    travellers: saved.travellers,
    tier: saved.tier,
    stops: saved.stops.map((s) => ({ slug: s.slug, nights: s.nights })),
  };
  const catalog = makeCatalog(await getCatalog());
  return { itinerary, ...planTrip(itinerary, catalog) };
}
