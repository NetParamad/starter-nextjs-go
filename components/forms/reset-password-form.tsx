"use client";

import Link from "next/link";
import { useActionState, useEffect } from "react";
import { LockKeyholeIcon } from "lucide-react";
import { resetPasswordAction } from "@/actions/auth";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

export function ResetPasswordForm({ token }: { token?: string }) {
  const [state, formAction, pending] = useActionState(
    resetPasswordAction,
    null,
  );

  useEffect(() => {
    if (state?.success) {
      // Full reload clears the old reset form before showing sign-in.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/sign-in?reset=1");
    }
  }, [state]);

  if (!token) {
    return (
      <Card>
        <CardHeader className="items-center text-center">
          <CardTitle className="font-heading text-2xl">
            Invalid reset link
          </CardTitle>
          <CardDescription>
            Request a new password reset link to continue.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Alert variant="destructive">
            <AlertTitle>Missing reset token</AlertTitle>
            <AlertDescription>
              Request a new password reset link from the forgot password page.
            </AlertDescription>
          </Alert>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/forgot-password" />}
          >
            Request new link
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="items-center text-center">
        <div className="mb-2 flex size-10 items-center justify-center rounded-lg bg-muted text-foreground">
          <LockKeyholeIcon className="size-4" aria-hidden="true" />
        </div>
        <CardTitle className="font-heading text-2xl">
          Choose a new password
        </CardTitle>
        <CardDescription>
          Your new password must be at least 8 characters.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {state?.error ? (
          <Alert id="reset-error" variant="destructive">
            <AlertTitle>Could not reset password</AlertTitle>
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        ) : null}

        <form action={formAction} className="flex flex-col gap-5">
          <input type="hidden" name="token" value={token} />
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="password">New password</FieldLabel>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                aria-invalid={state?.error ? true : undefined}
                aria-describedby={state?.error ? "reset-error" : undefined}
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
                aria-invalid={state?.error ? true : undefined}
                aria-describedby={state?.error ? "reset-error" : undefined}
                required
              />
            </Field>
          </FieldGroup>
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? <Spinner data-icon="inline-start" /> : null}
            Reset password
          </Button>
        </form>

        <Link
          href="/sign-in"
          className="text-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Back to sign in
        </Link>
      </CardContent>
    </Card>
  );
}
