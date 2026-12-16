"use client";

import { useActionState, useState } from "react";
import { inviteMemberAction } from "@/actions/organization";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";

const roleOptions = {
  admin: "Admin",
  member: "Member",
  viewer: "Viewer",
};

export function InviteMemberForm() {
  const [state, formAction, pending] = useActionState(inviteMemberAction, null);
  const [role, setRole] = useState<keyof typeof roleOptions>("member");

  return (
    <div className="flex flex-col gap-4">
      {state?.error ? (
        <Alert variant="destructive">
          <AlertTitle>Invitation failed</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}
      {state?.success ? (
        <Alert>
          <AlertTitle>Invitation sent</AlertTitle>
          <AlertDescription>{state.success}</AlertDescription>
        </Alert>
      ) : null}

      <form action={formAction} className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <input type="hidden" name="role" value={role} />
        <FieldGroup className="flex-1 flex-col gap-4 sm:flex-row sm:items-end">
          <Field className="flex-1">
            <FieldLabel htmlFor="invite-email">Email address</FieldLabel>
            <Input
              id="invite-email"
              name="email"
              type="email"
              placeholder="person@company.com"
              required
            />
          </Field>
          <Field className="sm:w-44">
            <FieldLabel htmlFor="invite-role">Role</FieldLabel>
            <Select
              items={roleOptions}
              value={role}
              onValueChange={(value) =>
                setRole((value ?? "member") as keyof typeof roleOptions)
              }
            >
              <SelectTrigger id="invite-role" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {Object.entries(roleOptions).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        </FieldGroup>
        <Button type="submit" disabled={pending}>
          {pending ? <Spinner data-icon="inline-start" /> : null}
          Send invitation
        </Button>
      </form>
    </div>
  );
}
