"use client";

import { useActionState, useState } from "react";
import { updateMemberRoleAction } from "@/actions/organization";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { roleLabels, type AppRole } from "@/lib/auth/permissions";

export function MemberRoleForm({
  memberId,
  currentRole,
  canAssignOwner,
}: {
  memberId: string;
  currentRole: string;
  canAssignOwner: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    updateMemberRoleAction,
    null,
  );
  const allowedRoles: AppRole[] = canAssignOwner
    ? ["owner", "admin", "member", "viewer"]
    : ["admin", "member", "viewer"];
  const initialRole = allowedRoles.includes(currentRole as AppRole)
    ? (currentRole as AppRole)
    : "member";
  const [role, setRole] = useState<AppRole>(initialRole);
  const roleOptions = Object.fromEntries(
    allowedRoles.map((value) => [value, roleLabels[value]]),
  );

  return (
    <form action={formAction} className="flex items-center gap-2">
      <input type="hidden" name="memberId" value={memberId} />
      <input type="hidden" name="role" value={role} />
      <Select
        items={roleOptions}
        value={role}
        onValueChange={(value) => setRole((value ?? "member") as AppRole)}
      >
        <SelectTrigger size="sm" className="w-32" aria-label="Member role">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {allowedRoles.map((value) => (
              <SelectItem key={value} value={value}>
                {roleLabels[value]}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <Button type="submit" size="sm" variant="outline" disabled={pending}>
        {pending ? <Spinner data-icon="inline-start" /> : null}
        Save
      </Button>
      {state?.error ? (
        <span role="alert" className="text-xs text-destructive">
          {state.error}
        </span>
      ) : null}
    </form>
  );
}
