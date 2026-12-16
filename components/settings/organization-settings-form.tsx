"use client";

import { useActionState } from "react";
import { updateOrganizationAction } from "@/actions/organization";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

export function OrganizationSettingsForm({
  name,
  slug,
}: {
  name: string;
  slug: string;
}) {
  const [state, formAction, pending] = useActionState(
    updateOrganizationAction,
    null,
  );

  return (
    <div className="flex flex-col gap-4">
      {state?.error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not update organization</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}
      {state?.success ? (
        <Alert>
          <AlertTitle>Saved</AlertTitle>
          <AlertDescription>{state.success}</AlertDescription>
        </Alert>
      ) : null}
      <form action={formAction} className="flex flex-col gap-5">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="org-name">Organization name</FieldLabel>
            <Input id="org-name" name="name" defaultValue={name} required minLength={2} />
          </Field>
          <Field>
            <FieldLabel htmlFor="org-slug">Slug</FieldLabel>
            <Input id="org-slug" name="slug" defaultValue={slug} required minLength={2} />
            <FieldDescription>
              Lowercase letters, numbers and hyphens.
            </FieldDescription>
          </Field>
        </FieldGroup>
        <Button type="submit" disabled={pending} className="w-fit">
          {pending ? <Spinner data-icon="inline-start" /> : null}
          Save changes
        </Button>
      </form>
    </div>
  );
}
