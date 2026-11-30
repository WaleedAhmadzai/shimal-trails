"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from "react";
import { LIMITS } from "@/data/pricing";
import { getTemplate } from "@/data/templates";
import type { Catalog } from "@/lib/itinerary";
import { addDays } from "@/lib/utils";
import type { Itinerary, ItineraryStop } from "@/types";
import { useCatalog } from "./CatalogProvider";

// Client Component: the working copy of the trip being planned. It lives in
// useReducer and localStorage so the builder responds instantly and works
// for visitors who are not signed in. "Save to my account" then stores it
// in the database through a Server Action (see lib/actions/trips.ts).

const STORAGE_KEY = "shimal:itinerary:v2";

/** The draft plus, when it came from the account, which saved plan it is. */
interface Draft extends Itinerary {
  savedId: string | null;
  title: string;
}

type State = Draft & { hydrated: boolean };

type Action =
  | { type: "HYDRATE"; draft: Draft }
  | { type: "ADD_STOP"; slug: string; nights: number }
  | { type: "REMOVE_STOP"; slug: string }
  | { type: "MOVE_STOP"; slug: string; direction: -1 | 1 }
  | { type: "SET_NIGHTS"; slug: string; nights: number }
  | { type: "UPDATE"; patch: Partial<Draft> }
  | { type: "CLEAR" };

const initialState: State = {
  hydrated: false,
  savedId: null,
  title: "",
  startDate: "2027-06-01",
  startCity: "islamabad",
  travellers: 2,
  tier: "standard",
  stops: [],
};

function clampNights(n: number) {
  return Math.min(Math.max(Math.round(n), 0), LIMITS.maxNightsPerStop);
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "HYDRATE":
      return { ...action.draft, hydrated: true };
    case "ADD_STOP":
      if (state.stops.some((s) => s.slug === action.slug) || state.stops.length >= LIMITS.maxStops) return state;
      return { ...state, stops: [...state.stops, { slug: action.slug, nights: clampNights(action.nights) }] };
    case "REMOVE_STOP":
      return { ...state, stops: state.stops.filter((s) => s.slug !== action.slug) };
    case "MOVE_STOP": {
      const index = state.stops.findIndex((s) => s.slug === action.slug);
      const target = index + action.direction;
      if (index < 0 || target < 0 || target >= state.stops.length) return state;
      const stops = [...state.stops];
      [stops[index], stops[target]] = [stops[target], stops[index]];
      return { ...state, stops };
    }
    case "SET_NIGHTS":
      return {
        ...state,
        stops: state.stops.map((s) => (s.slug === action.slug ? { ...s, nights: clampNights(action.nights) } : s)),
      };
    case "UPDATE":
      return { ...state, ...action.patch };
    case "CLEAR":
      return { ...state, stops: [], savedId: null, title: "" };
  }
}

/** Accept only well-formed saved data; anything else falls back to defaults. */
function sanitise(raw: unknown, fallback: Draft, catalog: Catalog): Draft {
  if (!raw || typeof raw !== "object") return fallback;
  const r = raw as Partial<Draft>;
  const stops = Array.isArray(r.stops)
    ? r.stops
        .filter((s): s is ItineraryStop => typeof s?.slug === "string" && catalog.has(s.slug))
        .map((s) => ({ slug: s.slug, nights: clampNights(Number(s.nights) || 0) }))
        .slice(0, LIMITS.maxStops)
    : [];
  return {
    savedId: typeof r.savedId === "string" && /^[a-f\d]{24}$/i.test(r.savedId) ? r.savedId : null,
    title: typeof r.title === "string" ? r.title.slice(0, 80) : "",
    startDate: typeof r.startDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.startDate) ? r.startDate : fallback.startDate,
    startCity: r.startCity === "lahore" ? "lahore" : "islamabad",
    travellers:
      Number.isInteger(r.travellers) && r.travellers! >= 1 && r.travellers! <= LIMITS.maxTravellers
        ? r.travellers!
        : fallback.travellers,
    tier: r.tier === "economy" || r.tier === "premium" ? r.tier : "standard",
    stops,
  };
}

/** The next 10th of `month` that is at least `minDays` after `today`. */
export function nextDateInMonth(today: string, month: number, minDays = 7) {
  const earliest = addDays(today, minDays);
  let year = Number(today.slice(0, 4));
  for (let i = 0; i < 3; i++, year++) {
    const candidate = `${year}-${String(month).padStart(2, "0")}-10`;
    if (candidate >= earliest) return candidate;
  }
  return earliest;
}

/** Three weeks out if that is in the open season (May–Oct), else next June. */
function defaultStartDate(today: string) {
  const inThreeWeeks = addDays(today, 21);
  const month = Number(inThreeWeeks.slice(5, 7));
  return month >= 5 && month <= 10 ? inThreeWeeks : nextDateInMonth(today, 6);
}

export function todayIso() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

/** A whole plan to load into the builder (a template, a shared link, a saved trip). */
export type LoadablePlan = Partial<Itinerary> & { stops: ItineraryStop[]; savedId?: string | null; title?: string };

interface ItineraryContextValue {
  itinerary: Itinerary;
  /** Id of the saved itinerary this draft belongs to, if any. */
  savedId: string | null;
  title: string;
  hydrated: boolean;
  count: number;
  has: (slug: string) => boolean;
  add: (slug: string) => void;
  remove: (slug: string) => void;
  move: (slug: string, direction: -1 | 1) => void;
  setNights: (slug: string, nights: number) => void;
  updateSettings: (settings: Partial<Omit<Itinerary, "stops">>) => void;
  setTitle: (title: string) => void;
  markSaved: (id: string, title: string) => void;
  loadTemplate: (id: string) => void;
  replace: (plan: LoadablePlan) => void;
  clear: () => void;
}

const ItineraryContext = createContext<ItineraryContextValue | null>(null);

export function ItineraryProvider({ children }: { children: React.ReactNode }) {
  const { bySlug } = useCatalog();
  const [state, dispatch] = useReducer(reducer, initialState);

  // Read saved data only after mount, so server and client HTML match.
  useEffect(() => {
    const fallback: Draft = { ...initialState, startDate: defaultStartDate(todayIso()) };
    let saved: unknown = null;
    try {
      saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
    } catch {
      saved = null;
    }
    dispatch({ type: "HYDRATE", draft: sanitise(saved, fallback, bySlug) });
    // Only on first mount: later catalog changes must not reset the draft.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    const { savedId, title, startDate, startCity, travellers, tier, stops } = state;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ savedId, title, startDate, startCity, travellers, tier, stops }));
  }, [state]);

  const has = useCallback((slug: string) => state.stops.some((s) => s.slug === slug), [state.stops]);

  const value = useMemo<ItineraryContextValue>(() => {
    const { hydrated, savedId, title, ...itinerary } = state;
    return {
      itinerary,
      savedId,
      title,
      hydrated,
      count: state.stops.length,
      has,
      add: (slug) => {
        const destination = bySlug.get(slug);
        if (destination) dispatch({ type: "ADD_STOP", slug, nights: destination.recommendedNights });
      },
      remove: (slug) => dispatch({ type: "REMOVE_STOP", slug }),
      move: (slug, direction) => dispatch({ type: "MOVE_STOP", slug, direction }),
      setNights: (slug, nights) => dispatch({ type: "SET_NIGHTS", slug, nights }),
      updateSettings: (settings) => dispatch({ type: "UPDATE", patch: settings }),
      setTitle: (next) => dispatch({ type: "UPDATE", patch: { title: next.slice(0, 80) } }),
      markSaved: (id, savedTitle) => dispatch({ type: "UPDATE", patch: { savedId: id, title: savedTitle } }),
      loadTemplate: (id) => {
        const template = getTemplate(id);
        if (!template) return;
        // Move the trip to the template's best month so every stop is open.
        dispatch({
          type: "UPDATE",
          patch: {
            stops: template.stops.filter((s) => bySlug.has(s.slug)),
            startDate: nextDateInMonth(todayIso(), template.bestMonth),
            savedId: null,
            title: template.name,
          },
        });
      },
      replace: (plan) =>
        dispatch({
          type: "UPDATE",
          patch: { ...plan, stops: plan.stops.filter((s) => bySlug.has(s.slug)), savedId: plan.savedId ?? null, title: plan.title ?? "" },
        }),
      clear: () => dispatch({ type: "CLEAR" }),
    };
  }, [state, has, bySlug]);

  return <ItineraryContext.Provider value={value}>{children}</ItineraryContext.Provider>;
}

export function useItinerary() {
  const context = useContext(ItineraryContext);
  if (!context) throw new Error("useItinerary must be used inside ItineraryProvider");
  return context;
}
