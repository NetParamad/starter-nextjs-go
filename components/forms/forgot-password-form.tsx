"use client";

import Link from "next/link";
import { useActionState } from "react";
import { KeyRoundIcon } from "lucide-react";
import { requestPasswordResetAction } from "@/actions/auth";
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

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(
    requestPasswordResetAction,
    null,
  );

  return (
    <Card>
      <CardHeader className="items-center text-center">
        <div className="mb-2 flex size-10 items-center justify-center rounded-lg bg-muted text-foreground">
          <KeyRoundIcon className="size-4" aria-hidden="true" />
        </div>
        <CardTitle className="font-heading text-2xl">Reset password</CardTitle>
        <CardDescription>
          Enter your email and we will send a reset link.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {state?.success ? (
          <Alert>
            <AlertTitle>Check your inbox</AlertTitle>
            <AlertDescription>{state.success}</AlertDescription>
          </Alert>
        ) : null}
        {state?.error ? (
          <Alert id="forgot-error" variant="destructive">
            <AlertTitle>Could not send reset link</AlertTitle>
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        ) : null}

        <form action={formAction} className="flex flex-col gap-5">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                aria-invalid={state?.error ? true : undefined}
                aria-describedby={state?.error ? "forgot-error" : undefined}
                required
              />
            </Field>
          </FieldGroup>
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? <Spinner data-icon="inline-start" /> : null}
            Send reset link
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
