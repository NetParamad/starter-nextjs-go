"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signInAction, signInOidcAction } from "@/actions/auth";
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

export function SignInForm({
  oidcEnabled,
  nextPath,
  resetSuccess,
  oidcError,
}: {
  oidcEnabled: boolean;
  nextPath?: string;
  resetSuccess?: boolean;
  oidcError?: boolean;
}) {
  const [state, formAction, pending] = useActionState(signInAction, null);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5 text-center">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Welcome back
        </h1>
        <p className="text-sm text-muted-foreground">
          Sign in to your workspace to continue.
        </p>
      </div>

      {resetSuccess ? (
        <Alert>
          <AlertTitle>Password updated</AlertTitle>
          <AlertDescription>Sign in with your new password.</AlertDescription>
        </Alert>
      ) : null}

      {oidcError ? (
        <Alert variant="destructive">
          <AlertTitle>Single sign-on failed</AlertTitle>
          <AlertDescription>Please try again or use email and password.</AlertDescription>
        </Alert>
      ) : null}

      {state?.error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not sign in</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <form action={formAction} className="flex flex-col gap-5">
        {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="owner@example.com"
              required
            />
          </Field>
          <Field>
            <div className="flex items-center justify-between">
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Link
                href="/forgot-password"
                className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </Field>
        </FieldGroup>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? <Spinner data-icon="inline-start" /> : null}
          Sign in
        </Button>
      </form>

      {oidcEnabled ? (
        <>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            or
            <span className="h-px flex-1 bg-border" />
          </div>
          <form action={signInOidcAction}>
            <Button type="submit" variant="outline" className="w-full">
              Continue with SSO
            </Button>
          </form>
        </>
      ) : null}

      <FieldDescription className="text-center">
        Accounts are invite-only. Ask your organization owner for an invitation.
      </FieldDescription>
    </div>
  );
}
