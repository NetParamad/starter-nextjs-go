"use client";

import { useActionState } from "react";
import { acceptInvitationAction } from "@/actions/organization";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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
