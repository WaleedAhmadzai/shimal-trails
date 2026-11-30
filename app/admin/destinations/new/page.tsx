import type { Metadata } from "next";
import { DestinationForm } from "@/components/admin/DestinationForm";
import { PageHeader } from "@/components/dashboard/ui";
import { requirePageUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "New destination" };

export default async function NewDestinationPage() {
  await requirePageUser("/admin/destinations/new", "ADMIN");
  return (
    <>
      <PageHeader title="New destination" description="It appears on the site as soon as you save it as published." />
      <DestinationForm />
    </>
  );
}
