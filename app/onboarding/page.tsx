import { Building2Icon } from "lucide-react";
import { redirect } from "next/navigation";
import { signOutAction } from "@/actions/auth";
import { ActivateOrganizationButton } from "@/components/activate-organization-button";
import { CreateOrganizationForm } from "@/components/forms/create-organization-form";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { getCurrentSession } from "@/lib/session";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export const instant = false;
export const metadata = { title: "Choose organization" };

export default async function OnboardingPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/sign-in");
  }

  const requestHeaders = await headers();
  const organizations =
    (await auth.api.listOrganizations({ headers: requestHeaders })) ?? [];
  const activeId = session.session.activeOrganizationId;

  return (
    <div className="flex min-h-svh flex-col bg-muted/30">
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b bg-background/70 px-4 backdrop-blur sm:px-6">
        <span className="font-heading text-sm font-semibold tracking-tight">
          Enterprise Starter
        </span>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <form action={signOutAction}>
            <Button type="submit" variant="ghost" size="sm">
              Sign out
            </Button>
          </form>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-10">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            Choose an organization
          </h1>
          <p className="text-sm text-muted-foreground">
            Signed in as {session.user.email}. Select a workspace or create a new
            one.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Your organizations</CardTitle>
              <CardDescription>
                Organizations you are a member of.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {organizations.length === 0 ? (
                <Empty className="border">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <Building2Icon />
                    </EmptyMedia>
                    <EmptyTitle>No organizations yet</EmptyTitle>
                    <EmptyDescription>
                      Create your first workspace using the form beside this
                      card.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              ) : (
                organizations.map((org) => (
                  <div
                    key={org.id}
                    data-organization-slug={org.slug}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-background/60 p-3 transition-colors hover:bg-muted/40"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Building2Icon className="size-4 text-muted-foreground" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{org.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {org.slug}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {org.id === activeId ? (
                        <Badge variant="secondary">Active</Badge>
                      ) : null}
                      <ActivateOrganizationButton organizationId={org.id} />
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Create organization</CardTitle>
              <CardDescription>
                Start a new workspace. You will be its owner.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CreateOrganizationForm />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
