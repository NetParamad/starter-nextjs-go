"use client";

import { useActionState, useEffect, useState } from "react";
import { createOrganizationAction } from "@/actions/organization";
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
import { slugify } from "@/lib/slug";

export function CreateOrganizationForm() {
  const [state, formAction, pending] = useActionState(
    createOrganizationAction,
    null,
  );
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);

  useEffect(() => {
    if (state?.success) {
      // Full reload avoids a stale router-cached redirect after creating an organization.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/dashboard");
    }
  }, [state]);

  function handleNameChange(value: string) {
    setName(value);
    if (!slugTouched) {
      setSlug(slugify(value));
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {state?.error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not create organization</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}
      <form action={formAction} className="flex flex-col gap-5">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="org-name">Organization name</FieldLabel>
            <Input
              id="org-name"
              name="name"
              value={name}
              onChange={(event) => handleNameChange(event.target.value)}
              placeholder="Acme Inc"
              required
              minLength={2}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="org-slug">Slug</FieldLabel>
            <Input
              id="org-slug"
              name="slug"
              value={slug}
              onChange={(event) => {
                setSlugTouched(true);
                setSlug(event.target.value);
              }}
              placeholder="acme"
              required
              minLength={2}
            />
            <FieldDescription>
              Lowercase letters, numbers and hyphens. Used in URLs.
            </FieldDescription>
          </Field>
        </FieldGroup>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? <Spinner data-icon="inline-start" /> : null}
          Create organization
        </Button>
      </form>
    </div>
  );
}
