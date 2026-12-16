"use client";

import { useTransition } from "react";
import { setActiveOrganizationAction } from "@/actions/organization";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export function ActivateOrganizationButton({
  organizationId,
}: {
  organizationId: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await setActiveOrganizationAction(organizationId);
          // Full reload avoids a stale router-cached dashboard redirect after the active organization changes.
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.assign("/dashboard");
        })
      }
    >
      {pending ? <Spinner data-icon="inline-start" /> : null}
      Open
    </Button>
  );
}
