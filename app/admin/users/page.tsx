import type { Metadata } from "next";
import { Search } from "lucide-react";
import { UserRoleForm } from "@/components/admin/UserRoleForm";
import { PageHeader, RoleBadge, tableClasses as t } from "@/components/dashboard/ui";
import { getRegion } from "@/data/regions";
import { requirePageUser } from "@/lib/auth/session";
import { listUsers } from "@/lib/services/users";

export const metadata: Metadata = { title: "Manage users" };

type Props = { searchParams: Promise<{ q?: string }> };

/** Server Component. listUsers selects only public fields: never the password hash. */
export default async function AdminUsersPage({ searchParams }: Props) {
  const admin = await requirePageUser("/admin/users", "ADMIN");
  const q = (await searchParams).q?.trim().slice(0, 60) || undefined;
  const users = await listUsers(admin, { q });

  return (
    <>
      <PageHeader title="Users" description="Change roles. Operators need a company and at least one region." />
      <form action="/admin/users" method="get" className="relative mb-5 max-w-md" role="search">
        <label htmlFor="users-q" className="sr-only">Search users</label>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
        <input id="users-q" name="q" defaultValue={q} placeholder="Search by name or email" className="h-11 w-full rounded-full border border-line-strong bg-snow pl-11 pr-4 text-sm outline-none focus:border-pine focus:ring-4 focus:ring-pine/10" />
      </form>

      <div className={t.wrap}>
        <table className={t.table}>
          <thead>
            <tr>
              <th scope="col" className={t.th}>User</th>
              <th scope="col" className={t.th}>Role</th>
              <th scope="col" className={t.th}>Joined</th>
              <th scope="col" className={t.th}>Change role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className={t.row}>
                <td className={t.td}>
                  <span className="font-medium">{user.name}</span>
                  <span className="block text-xs text-muted">{user.email}</span>
                </td>
                <td className={t.td}>
                  <RoleBadge role={user.role} />
                  {user.role === "OPERATOR" && (
                    <span className="mt-1 block text-xs text-muted">
                      {user.company ?? "No company"} · {user.operatorRegions.map((r) => getRegion(r)?.name).join(", ")}
                    </span>
                  )}
                </td>
                <td className={`${t.td} text-muted`}>
                  {new Date(user.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                </td>
                <td className={`${t.td} min-w-72`}>
                  <UserRoleForm user={user} isSelf={user.id === admin.id} />
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-muted">No users match your search.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
