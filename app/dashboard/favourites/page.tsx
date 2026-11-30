import type { Metadata } from "next";
import { Heart } from "lucide-react";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/dashboard/ui";
import { DestinationCard } from "@/components/destinations/DestinationCard";
import { requirePageUser } from "@/lib/auth/session";
import { getDestinationsBySlugs } from "@/lib/data/destinations";
import { listFavouriteSlugs } from "@/lib/services/favourites";

export const metadata: Metadata = { title: "Favourites" };

export default async function FavouritesPage() {
  const user = await requirePageUser("/dashboard/favourites");
  const favourites = await getDestinationsBySlugs(await listFavouriteSlugs(user.id));

  return (
    <>
      <PageHeader title="Favourites" description="Places you saved with the heart button." />
      {favourites.length === 0 ? (
        <EmptyState icon={Heart} title="No favourites yet" description="Tap the heart on any destination to keep it here.">
          <Button href="/destinations" variant="pine">Browse destinations</Button>
        </EmptyState>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {favourites.map((destination) => (
            <li key={destination.slug}>
              <DestinationCard destination={destination} variant="compact" />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
