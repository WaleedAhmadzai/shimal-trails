"use client";

import { useActionState, useState } from "react";
import { Trash2 } from "lucide-react";
import { SubmitButton } from "@/components/forms/SubmitButton";
import { regions } from "@/data/regions";
import { deleteUserAction, setUserRoleAction } from "@/lib/actions/account";
import { EMPTY_STATE } from "@/lib/actions/form-state";
import type { UserView } from "@/lib/services/users";
import { cn } from "@/lib/utils";
import type { Role } from "@/types";

export interface UserRoleFormProps {
  user: UserView;
  /** The admin cannot demote or delete their own account. */
  isSelf: boolean;
}

/**
 * Client Component: choosing "Operator" reveals the company and region
 * fields (useState). Saving goes through a Server Action that checks the
 * admin role again on the server.
 */
export function UserRoleForm({ user, isSelf }: UserRoleFormProps) {
  const [state, action] = useActionState(setUserRoleAction, EMPTY_STATE);
  const [deleteState, deleteAction] = useActionState(deleteUserAction, EMPTY_STATE);
  const [role, setRole] = useState<Role>(user.role);
  const message = state.message ?? deleteState.message;
  const failed = state.ok === false || deleteState.ok === false;

  return (
    <div className="space-y-2">
      <form action={action} className="flex flex-wrap items-center gap-2">
        <input type="hidden" name="id" value={user.id} />
        <label className="sr-only" htmlFor={`role-${user.id}`}>Role for {user.name}</label>
        <select
          id={`role-${user.id}`}
          name="role"
          value={role}
          onChange={(e) => setRole(e.target.value as Role)}
          disabled={isSelf}
          className="h-9 rounded-full border border-line-strong bg-snow px-3 text-sm outline-none focus:border-pine disabled:opacity-60"
        >
          <option value="USER">Traveller</option>
          <option value="OPERATOR">Operator</option>
          <option value="ADMIN">Admin</option>
        </select>
        {!isSelf && (
          <SubmitButton size="sm" variant="outline" pendingLabel="Saving…">
            Save
          </SubmitButton>
        )}
        {isSelf && <span className="text-xs text-muted">This is you</span>}
        {role === "OPERATOR" && (
          <div className="basis-full space-y-2 rounded-2xl bg-paper p-3">
            <input
              name="company"
              defaultValue={user.company ?? ""}
              placeholder="Company name"
              aria-label="Company name"
              className="h-9 w-full rounded-full border border-line-strong bg-snow px-3 text-sm outline-none focus:border-pine"
            />
            <fieldset className="flex flex-wrap gap-1.5">
              <legend className="sr-only">Regions served</legend>
              {regions.map((region) => (
                <label key={region.id} className="cursor-pointer rounded-full border border-line-strong px-2.5 py-1 text-xs has-[:checked]:border-pine has-[:checked]:bg-pine has-[:checked]:text-snow">
                  <input type="checkbox" name="operatorRegions" value={region.id} defaultChecked={user.operatorRegions.includes(region.id)} className="sr-only" />
                  {region.name}
                </label>
              ))}
            </fieldset>
            {state.fields?.operatorRegions && <p className="text-xs text-danger">{state.fields.operatorRegions}</p>}
          </div>
        )}
      </form>
      <div className="flex items-center gap-3">
        {!isSelf && (
          <form action={deleteAction}>
            <input type="hidden" name="id" value={user.id} />
            <SubmitButton size="sm" variant="ghost" pendingLabel="Deleting…" confirm={`Delete ${user.name}'s account and all their data?`}>
              <Trash2 className="size-4 text-danger" aria-hidden />
              <span className="text-danger">Delete</span>
            </SubmitButton>
          </form>
        )}
        {message && (
          <p role="status" className={cn("text-xs", failed ? "text-danger" : "text-pine")}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
