"use client";

import { useRouter } from "next/navigation";
import { PencilLine } from "lucide-react";
import { Button, type ButtonProps } from "@/components/common/Button";
import { useItinerary, type LoadablePlan } from "@/context/ItineraryProvider";

export interface OpenInBuilderButtonProps {
  plan: LoadablePlan;
  label?: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
}

/** Client Component: loads a saved itinerary into the builder on click. */
export function OpenInBuilderButton({ plan, label = "Edit in builder", variant = "outline", size = "sm" }: OpenInBuilderButtonProps) {
  const { replace } = useItinerary();
  const router = useRouter();
  return (
    <Button
      variant={variant}
      size={size}
      onClick={() => {
        replace(plan);
        router.push("/itinerary");
      }}
    >
      <PencilLine className="size-4" aria-hidden />
      {label}
    </Button>
  );
}
