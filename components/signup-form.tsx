"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ShieldCheckIcon } from "lucide-react";
import { createInvitedAccountAction } from "@/actions/organization";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export function SignupForm({
  className,
  invitationId,
  email,
  organizationName,
  role,
  ...props
}: React.ComponentProps<"div"> & {
  invitationId?: string;
  email?: string;
  organizationName?: string;
  role?: string;
}) {
  if (!invitationId || !email || !organizationName) {
    return (
      <div className={cn("flex flex-col gap-6", className)} {...props}>
        <Card className="overflow-hidden p-0">
          <CardContent className="grid p-0 md:grid-cols-2">
            <div className="flex flex-col justify-center gap-5 p-6 md:p-8">
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="font-heading text-2xl font-bold">Invitation required</h1>
                <p className="text-balance text-muted-foreground">
                  Public signup is disabled. Organization owners and admins send
                  email invitations to add members.
                </p>
              </div>
              <FieldDescription className="text-center">
                Already have an account? <Link href="/sign-in">Sign in</Link>
              </FieldDescription>
              <Link
                href="/sign-in"
                className={cn(buttonVariants({ className: "w-full" }))}
              >
                Back to sign in
              </Link>
            </div>
            <div className="relative hidden items-center justify-center bg-muted p-8 md:flex">
              <div className="flex max-w-xs flex-col items-center gap-4 text-center">
                <div className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <ShieldCheckIcon />
                </div>
                <p className="font-heading text-lg font-semibold">
                  Access is granted intentionally.
                </p>
                <p className="text-sm text-muted-foreground">
                  Invited users create their account from a single-use,
                  expiring invitation link.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <InvitedSignupForm
      className={className}
      invitationId={invitationId}
      email={email}
      organizationName={organizationName}
      role={role ?? "member"}
      {...props}
    />
  );
}

function InvitedSignupForm({
  className,
  invitationId,
  email,
  organizationName,
  role,
  ...props
}: React.ComponentProps<"div"> & {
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
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form action={formAction} className="p-6 md:p-8">
            <input type="hidden" name="invitationId" value={invitationId} />
            <FieldGroup>
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="font-heading text-2xl font-bold">
                  Join {organizationName}
                </h1>
                <p className="text-sm text-balance text-muted-foreground">
                  Create your account for {email} as {role}
                </p>
              </div>

              {state?.error ? (
                <Alert variant="destructive">
                  <AlertTitle>Could not create account</AlertTitle>
                  <AlertDescription>{state.error}</AlertDescription>
                </Alert>
              ) : null}

              <Field>
                <FieldLabel htmlFor="name">Full name</FieldLabel>
                <Input
                  id="name"
                  name="name"
                  autoComplete="name"
                  placeholder="Ada Lovelace"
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
              <Field className="grid grid-cols-2 gap-4">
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
              </Field>
              <FieldDescription>
                Must be at least 8 characters long.
              </FieldDescription>
              <Field>
                <Button type="submit" disabled={pending} className="w-full">
                  {pending ? <Spinner data-icon="inline-start" /> : null}
                  Create account and join
                </Button>
              </Field>
              <FieldDescription className="text-center">
                Already have an account?{" "}
                <Link href={`/sign-in?next=/accept-invitation/${invitationId}`}>
                  Sign in
                </Link>
              </FieldDescription>
            </FieldGroup>
          </form>
          <div className="relative hidden items-center justify-center bg-muted p-8 md:flex">
            <div className="flex max-w-xs flex-col items-center gap-4 text-center">
              <div className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <ShieldCheckIcon />
              </div>
              <p className="font-heading text-lg font-semibold">
                Welcome to {organizationName}.
              </p>
              <p className="text-sm text-muted-foreground">
                Your invitation is single-use and expires after seven days.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
