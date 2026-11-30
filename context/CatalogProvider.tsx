"use client";

import { createContext, useContext, useMemo } from "react";
import { makeCatalog, type Catalog } from "@/lib/itinerary";
import type { CatalogDestination } from "@/types";

// Client Component: hands the destination list (read from the database by
// the server layout) to the browser-side planner, so the itinerary builder
// can calculate routes and costs instantly without a request per change.

interface CatalogContextValue {
  list: CatalogDestination[];
  bySlug: Catalog;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ destinations, children }: { destinations: CatalogDestination[]; children: React.ReactNode }) {
  const value = useMemo(() => ({ list: destinations, bySlug: makeCatalog(destinations) }), [destinations]);
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const context = useContext(CatalogContext);
  if (!context) throw new Error("useCatalog must be used inside CatalogProvider");
  return context;
}
