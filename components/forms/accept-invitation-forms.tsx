"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  acceptInvitationAction,
  createInvitedAccountAction,
} from "@/actions/organization";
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

export function AcceptInvitationForm({
  invitationId,
  organizationName,
  role,
}: {
  invitationId: string;
  organizationName: string;
  role: string;
}) {
  const [state, formAction, pending] = useActionState(
    acceptInvitationAction,
    null,
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5 text-center">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Join {organizationName}
        </h1>
        <p className="text-sm text-muted-foreground">
          You have been invited as {role}.
        </p>
      </div>

      {state?.error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not accept invitation</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <form action={formAction} className="flex flex-col gap-4">
        <input type="hidden" name="invitationId" value={invitationId} />
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? <Spinner data-icon="inline-start" /> : null}
          Accept invitation
        </Button>
      </form>
    </div>
  );
}

export function CreateInvitedAccountForm({
  invitationId,
  email,
  organizationName,
  role,
}: {
  invitationId: string;
  email: string;
  organizationName: string;
  role: string;
}) {
  const [state, formAction, pending] = useActionState(
    createInvitedAccountAction,
    null,
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5 text-center">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Join {organizationName}
        </h1>
        <p className="text-sm text-muted-foreground">
          Create your account for {email} to join as {role}.
        </p>
      </div>

      {state?.error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not create account</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <form action={formAction} className="flex flex-col gap-5">
        <input type="hidden" name="invitationId" value={invitationId} />
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="name">Full name</FieldLabel>
            <Input
              id="name"
              name="name"
              autoComplete="name"
              required
              minLength={2}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input id="email" value={email} readOnly disabled />
            <FieldDescription>
              This address is fixed by your invitation.
            </FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="confirmPassword">Confirm password</FieldLabel>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </Field>
        </FieldGroup>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? <Spinner data-icon="inline-start" /> : null}
          Create account and join
        </Button>
      </form>

      <FieldDescription className="text-center">
        Already have an account?{" "}
        <Link
          href={`/sign-in?next=/accept-invitation/${invitationId}`}
          className="underline underline-offset-4 hover:text-foreground"
        >
          Sign in
        </Link>
      </FieldDescription>
    </div>
  );
}
