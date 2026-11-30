import type { Metadata } from "next";
import { DestinationForm } from "@/components/admin/DestinationForm";
import { PageHeader } from "@/components/dashboard/ui";
import { requirePageUser } from "@/lib/auth/session";
import { orNotFound } from "@/lib/page-guards";
import { getDestination } from "@/lib/services/destinations";

export const metadata: Metadata = { title: "Edit destination" };

type Props = { params: Promise<{ id: string }> };

export default async function EditDestinationPage({ params }: Props) {
  const { id } = await params;
  const admin = await requirePageUser(`/admin/destinations/${id}/edit`, "ADMIN");
  const destination = await orNotFound(getDestination(id, admin));
  return (
    <>
      <PageHeader title={`Edit ${destination.name}`} description="Changes are live as soon as you save." />
      <DestinationForm destination={destination} />
    </>
  );
}
