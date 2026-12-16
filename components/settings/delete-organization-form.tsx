"use client";

import { useActionState, useEffect } from "react";
import { deleteOrganizationAction } from "@/actions/organization";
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

export function DeleteOrganizationForm({ slug }: { slug: string }) {
  const [state, formAction, pending] = useActionState(
    deleteOrganizationAction,
    null,
  );

  useEffect(() => {
    if (state?.success) {
      // Full reload clears the deleted organization from the router tree.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/onboarding");
    }
  }, [state]);

  return (
    <div className="flex flex-col gap-4">
      {state?.error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not delete organization</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}
      <form action={formAction} className="flex flex-col gap-5">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="delete-confirmation">
              Type {slug} to confirm
            </FieldLabel>
            <Input
              id="delete-confirmation"
              name="confirmation"
              autoComplete="off"
              placeholder={slug}
              required
            />
            <FieldDescription>
              This permanently deletes the organization, memberships, invitations
              and audit records.
            </FieldDescription>
          </Field>
        </FieldGroup>
        <Button type="submit" variant="destructive" disabled={pending} className="w-fit">
          {pending ? <Spinner data-icon="inline-start" /> : null}
          Delete organization
        </Button>
      </form>
    </div>
  );
}
