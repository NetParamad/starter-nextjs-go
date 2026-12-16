import { eq } from "drizzle-orm";
import Link from "next/link";
import { headers } from "next/headers";
import { signOutAction } from "@/actions/auth";
import { AcceptInvitationForm } from "@/components/forms/accept-invitation-forms";
import { SignupForm } from "@/components/signup-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { user as userTable } from "@/lib/db/schema";
import { getInvitationDetails } from "@/lib/invitations";
import { isExpired } from "@/lib/time";
import { cn } from "@/lib/utils";

export const instant = false;
export const metadata = { title: "Accept invitation" };

export default async function AcceptInvitationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const invite = await getInvitationDetails(id);
  const expired = invite ? isExpired(invite.expiresAt) : true;

  if (!invite || invite.status !== "pending" || expired) {
    return (
      <div className="mx-auto w-full max-w-md">
        <Card>
          <CardHeader>
            <CardTitle>Organization invitation</CardTitle>
            <CardDescription>
              Accept your invitation to join an organization workspace.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4">
              <Alert variant="destructive">
                <AlertTitle>Invitation unavailable</AlertTitle>
                <AlertDescription>
                  This invitation is invalid, already used, or has expired.
                </AlertDescription>
              </Alert>
              <Link
                href="/sign-in"
                className={cn(buttonVariants({ variant: "outline" }), "w-full")}
              >
                Back to sign in
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <InvitationContent invite={invite} />;
}

async function InvitationContent({
  invite,
}: {
  invite: NonNullable<Awaited<ReturnType<typeof getInvitationDetails>>>;
}) {
  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders });
  const role = invite.role ?? "member";

  if (session) {
    if (session.user.email.toLowerCase() !== invite.email.toLowerCase()) {
      return (
        <div className="mx-auto w-full max-w-md">
          <Card>
            <CardHeader>
              <CardTitle>Organization invitation</CardTitle>
              <CardDescription>
                Accept your invitation to join an organization workspace.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4">
                <Alert variant="destructive">
                  <AlertTitle>Wrong account</AlertTitle>
                  <AlertDescription>
                    This invitation is for {invite.email}, but you are signed in
                    as {session.user.email}. Sign out and sign in with the
                    invited email.
                  </AlertDescription>
                </Alert>
                <form action={signOutAction}>
                  <Button type="submit" variant="outline" className="w-full">
                    Sign out
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return (
      <div className="mx-auto w-full max-w-md">
        <Card>
          <CardHeader>
            <CardTitle>Organization invitation</CardTitle>
            <CardDescription>
              Accept your invitation to join an organization workspace.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AcceptInvitationForm
              invitationId={invite.id}
              organizationName={invite.organizationName}
              role={role}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  const existingUsers = await db
    .select({ id: userTable.id })
    .from(userTable)
    .where(eq(userTable.email, invite.email.toLowerCase()))
    .limit(1);

  if (existingUsers.length > 0) {
    return (
      <div className="mx-auto w-full max-w-md">
        <Card>
          <CardHeader>
            <CardTitle>Organization invitation</CardTitle>
            <CardDescription>
              Accept your invitation to join an organization workspace.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4">
              <Alert>
                <AlertTitle>Account already exists</AlertTitle>
                <AlertDescription>
                  Sign in as {invite.email} to accept this invitation.
                </AlertDescription>
              </Alert>
              <Link
                href={`/sign-in?next=/accept-invitation/${invite.id}`}
                className={cn(buttonVariants({ className: "w-full" }))}
              >
                Sign in to accept
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm md:max-w-4xl">
      <SignupForm
        invitationId={invite.id}
        email={invite.email}
        organizationName={invite.organizationName}
        role={role}
      />
    </div>
  );
}
