"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { ShieldCheckIcon } from "lucide-react";
import { signInAction, signInOidcAction } from "@/actions/auth";
import { GoogleAuthButton } from "@/components/google-auth-button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import type { DemoAccount } from "@/lib/demo-accounts";
import { cn } from "@/lib/utils";

export function LoginForm({
  className,
  oidcEnabled,
  nextPath,
  resetSuccess,
  oidcError,
  demoAccounts,
  ...props
}: React.ComponentProps<"div"> & {
  oidcEnabled: boolean;
  nextPath?: string;
  resetSuccess?: boolean;
  oidcError?: boolean;
  demoAccounts?: DemoAccount[];
}) {
  const [state, formAction, pending] = useActionState(signInAction, null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form action={formAction} className="p-6 md:p-8">
            {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}
            <FieldGroup>
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="font-heading text-2xl font-bold">Welcome back</h1>
                <p className="text-balance text-muted-foreground">
                  Sign in to your Enterprise Starter workspace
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
                <Alert id="login-error" variant="destructive">
                  <AlertTitle>Could not sign in</AlertTitle>
                  <AlertDescription>{state.error}</AlertDescription>
                </Alert>
              ) : null}

              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="owner@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  aria-invalid={state?.error ? true : undefined}
                  aria-describedby={state?.error ? "login-error" : undefined}
                  required
                />
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <Link
                    href="/forgot-password"
                    className="ml-auto text-sm underline-offset-2 hover:underline"
                  >
                    Forgot your password?
                  </Link>
                </div>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  aria-invalid={state?.error ? true : undefined}
                  aria-describedby={state?.error ? "login-error" : undefined}
                  required
                />
              </Field>
              <Field>
                <Button type="submit" disabled={pending} className="w-full">
                  {pending ? <Spinner data-icon="inline-start" /> : null}
                  Sign in
                </Button>
              </Field>
              <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
                Or continue with
              </FieldSeparator>
              <Field className="flex flex-col gap-2.5">
                <GoogleAuthButton />
                {oidcEnabled ? (
                  <Button
                    variant="outline"
                    type="submit"
                    formAction={signInOidcAction}
                    className="w-full"
                  >
                    Continue with SSO
                  </Button>
                ) : null}
              </Field>
              <FieldDescription className="text-center leading-relaxed">
                Accounts are invite-only. Ask your organization owner for an
                invitation. <Link href="/signup">Learn more</Link>
              </FieldDescription>
              <p className="text-center text-xs text-muted-foreground">
                Google sign-in is shown as UI preview and is not connected yet.
              </p>
            </FieldGroup>
          </form>
          <div className="relative hidden flex-col items-center justify-center gap-6 bg-gradient-to-br from-muted via-muted/70 to-primary/10 p-8 md:flex">
            <div className="relative z-10 flex max-w-xs flex-col items-center gap-4 text-center">
              <div className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <ShieldCheckIcon />
              </div>
              <p className="font-heading text-lg font-semibold">
                Built for teams that take access seriously.
              </p>
              <p className="text-sm text-muted-foreground">
                Organizations, granular roles, audit trails and self-hosted
                infrastructure in one starter.
              </p>
            </div>
            {demoAccounts?.length ? (
              <div className="w-full max-w-xs rounded-lg border bg-background/80 p-3 text-left shadow-sm">
                <p className="mb-2 text-xs font-medium text-muted-foreground">
                  Demo accounts — click to fill
                </p>
                <div className="flex flex-col gap-1.5">
                  {demoAccounts.map((account) => (
                    <button
                      key={account.email}
                      type="button"
                      aria-label={`Use demo ${account.role} account ${account.email}`}
                      onClick={() => {
                        setEmail(account.email);
                        setPassword(account.password);
                      }}
                      className="flex items-center justify-between gap-3 rounded-md px-3 py-2.5 text-left text-sm transition-colors duration-200 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <span className="font-medium capitalize">{account.role}</span>
                      <span className="truncate text-muted-foreground">
                        {account.email}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="mt-2 border-t pt-2 text-[11px] text-muted-foreground">
                  Password: {demoAccounts[0]?.password}
                </p>
              </div>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
