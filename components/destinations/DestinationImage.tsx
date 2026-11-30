import Image from "next/image";
import { Topography } from "@/components/common/Topography";
import { cn, formatAltitude } from "@/lib/utils";
import type { Destination } from "@/types";

export interface DestinationImageProps {
  destination: Pick<Destination, "slug" | "name" | "altitudeM" | "photo">;
  sizes: string;
  priority?: boolean;
  className?: string;
}

const POSTER_TONES = [
  "from-pine to-pine-deep",
  "from-[#3a2f26] to-[#141110]",
  "from-glacier to-pine-deep",
  "from-pine-deep to-ink",
];

/**
 * The destination photo through next/image, or, when a destination has no
 * photo yet, a designed contour poster with the place's altitude.
 */
export function DestinationImage({ destination, sizes, priority = false, className }: DestinationImageProps) {
  if (destination.photo) {
    return (
      <Image
        src={destination.photo.src}
        alt={destination.photo.alt}
        sizes={sizes}
        priority={priority}
        // Photos uploaded by an admin are served from the database as they are.
        unoptimized={destination.photo.src.startsWith("/api/")}
        fill
        className={cn("object-cover", className)}
      />
    );
  }

  const seed = destination.slug.length + destination.altitudeM;
  return (
    <div
      role="img"
      aria-label={`Contour illustration for ${destination.name}`}
      className={cn("absolute inset-0 bg-gradient-to-br text-snow", POSTER_TONES[seed % POSTER_TONES.length], className)}
    >
      <Topography seed={seed} className="text-snow/15" />
      <span className="absolute inset-x-0 top-1/3 text-center font-display text-[min(18vw,7rem)] leading-none text-snow/[0.07] select-none">
        {formatAltitude(destination.altitudeM)}
      </span>
    </div>
  );
}
