"use client";

import { createContext, useCallback, useContext, useMemo, useOptimistic, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toggleFavouriteAction } from "@/lib/actions/account";

// Client Component: favourites belong to the signed-in user and live in the
// database. The server layout passes the saved list in; a click updates the
// heart immediately (useOptimistic) while a Server Action saves the change.
// Visitors who are not signed in are sent to the login page and come back.

interface FavouritesContextValue {
  favourites: string[];
  signedIn: boolean;
  isFavourite: (slug: string) => boolean;
  /** Returns "added", "removed", or "login" when the visitor must sign in first. */
  toggle: (slug: string) => "added" | "removed" | "login";
}

const FavouritesContext = createContext<FavouritesContextValue | null>(null);

export interface FavouritesProviderProps {
  /** Slugs saved in the database for the current user. */
  initial: string[];
  signedIn: boolean;
  children: React.ReactNode;
}

export function FavouritesProvider({ initial, signedIn, children }: FavouritesProviderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const [favourites, applyOptimistic] = useOptimistic(initial, (current: string[], change: { slug: string; add: boolean }) =>
    change.add ? [...current, change.slug] : current.filter((s) => s !== change.slug),
  );

  const toggle = useCallback(
    (slug: string) => {
      if (!signedIn) {
        router.push(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
        return "login" as const;
      }
      const add = !favourites.includes(slug);
      startTransition(async () => {
        applyOptimistic({ slug, add });
        await toggleFavouriteAction(slug, add);
        router.refresh();
      });
      return add ? ("added" as const) : ("removed" as const);
    },
    [signedIn, favourites, router, pathname, applyOptimistic],
  );

  const value = useMemo<FavouritesContextValue>(
    () => ({ favourites, signedIn, isFavourite: (slug) => favourites.includes(slug), toggle }),
    [favourites, signedIn, toggle],
  );

  return <FavouritesContext.Provider value={value}>{children}</FavouritesContext.Provider>;
}

export function useFavourites() {
  const context = useContext(FavouritesContext);
  if (!context) throw new Error("useFavourites must be used inside FavouritesProvider");
  return context;
}
