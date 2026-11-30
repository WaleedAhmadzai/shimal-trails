import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { CatalogProvider } from "@/context/CatalogProvider";
import { FavouritesProvider } from "@/context/FavouritesProvider";
import { ItineraryProvider } from "@/context/ItineraryProvider";
import { ToastProvider } from "@/context/ToastProvider";
import { getCurrentUser } from "@/lib/auth/session";
import { getCatalog } from "@/lib/data/destinations";
import { listFavouriteSlugs } from "@/lib/services/favourites";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.AUTH_URL ?? "https://shimal-trails.vercel.app"),
  title: {
    default: "Shimal Trails · Plan your trip to northern Pakistan",
    template: "%s · Shimal Trails",
  },
  description:
    "Plan a realistic trip to Hunza, Skardu, Naran, Swat and more: real drive times, season and altitude checks, and a live budget in PKR.",
  openGraph: {
    type: "website",
    siteName: "Shimal Trails",
    locale: "en_PK",
  },
};

export const viewport: Viewport = {
  themeColor: "#123f2a",
};

const NAV_LINKS = [
  { href: "/destinations", label: "Destinations" },
  { href: "/itinerary", label: "Itinerary" },
  { href: "/plan-trip", label: "Get a quote" },
  { href: "/about", label: "About" },
];

/**
 * Server Component. It reads the signed-in user, the destination catalog
 * and the user's favourites from the database once per request, and hands
 * them to the client providers as props.
 */
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const [catalog, favourites] = await Promise.all([getCatalog(), user ? listFavouriteSlugs(user.id) : []]);

  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${instrument.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <CatalogProvider destinations={catalog}>
          <ItineraryProvider>
            <FavouritesProvider initial={favourites} signedIn={Boolean(user)}>
              <ToastProvider>
                <Navbar links={NAV_LINKS} user={user ? { name: user.name, email: user.email, role: user.role } : null} />
                <main id="main" className="flex-1">
                  {children}
                </main>
                <Footer links={[{ href: "/", label: "Home" }, ...NAV_LINKS]} />
              </ToastProvider>
            </FavouritesProvider>
          </ItineraryProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}
