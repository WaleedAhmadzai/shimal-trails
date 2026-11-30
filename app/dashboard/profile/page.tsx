import type { Metadata } from "next";
import { PasswordForm, ProfileForm } from "@/components/dashboard/AccountForms";
import { Card, PageHeader, RoleBadge } from "@/components/dashboard/ui";
import { requirePageUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const user = await requirePageUser("/dashboard/profile");
  // Only ask whether a password exists; the hash itself never leaves the database.
  const account = await prisma.user.findUnique({ where: { id: user.id }, select: { passwordHash: true, createdAt: true } });
  const hasPassword = Boolean(account?.passwordHash);

  return (
    <>
      <PageHeader title="Profile" description="Your account details." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-sans text-base font-medium">Your details</h3>
            <RoleBadge role={user.role} />
          </div>
          <ProfileForm name={user.name} email={user.email} />
        </Card>
        <Card>
          <h3 className="mb-5 font-sans text-base font-medium">Password</h3>
          {hasPassword ? (
            <PasswordForm />
          ) : (
            <p className="text-sm text-muted">You sign in with Google, so this account has no password to change.</p>
          )}
        </Card>
      </div>
      {account && (
        <p className="mt-6 text-xs text-muted">
          Member since {account.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
        </p>
      )}
    </>
  );
}
