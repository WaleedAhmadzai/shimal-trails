import type { MetadataRoute } from "next";
import { getDestinations } from "@/lib/data/destinations";

// Built on request, not at build time, so a build never needs the database.
export const dynamic = "force-dynamic";

const BASE = process.env.AUTH_URL ?? "https://shimal-trails.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/destinations", "/itinerary", "/plan-trip", "/about"].map((path) => ({
    url: `${BASE}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));
  const destinations = (await getDestinations()).map((d) => ({
    url: `${BASE}/destinations/${d.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));
  return [...pages, ...destinations];
}
