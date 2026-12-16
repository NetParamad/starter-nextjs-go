import { redirect } from "next/navigation";
import { DeleteOrganizationForm } from "@/components/settings/delete-organization-form";
import { OrganizationSettingsForm } from "@/components/settings/organization-settings-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { can, roleLabels, isAppRole } from "@/lib/auth/permissions";
import { getOrganizationContext } from "@/lib/session";

export const instant = false;
export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const context = await getOrganizationContext();
  if (!context.activeOrganization) {
    redirect("/onboarding");
  }
  const role = context.role ?? "member";
  const canManageSettings = can(role, "settings:update");
  const canDelete = can(role, "organization:delete");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage your account and organization configuration.
        </p>
      </div>

      <Tabs defaultValue="profile">
        <TabsList className="w-full justify-start overflow-x-auto sm:w-fit">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="organization">Organization</TabsTrigger>
          <TabsTrigger value="danger">Danger zone</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="pt-4">
          <Card>
            <CardHeader>
              <CardTitle>Your profile</CardTitle>
              <CardDescription>Account details for the current session.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 text-sm sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <span className="text-muted-foreground">Name</span>
                <span className="font-medium">{context.user.name}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-muted-foreground">Email</span>
                <span className="font-medium">{context.user.email}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-muted-foreground">Organization role</span>
                <Badge variant="secondary" className="w-fit">
                  {isAppRole(role) ? roleLabels[role] : role}
                </Badge>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-muted-foreground">Active organization</span>
                <span className="font-medium">
                  {context.activeOrganization.name}
                </span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="organization" className="pt-4">
          <Card>
            <CardHeader>
              <CardTitle>Organization settings</CardTitle>
              <CardDescription>
                Update the organization name and URL slug.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {canManageSettings ? (
                <OrganizationSettingsForm
                  name={context.activeOrganization.name}
                  slug={context.activeOrganization.slug}
                />
              ) : (
                <Alert>
                  <AlertTitle>Read-only access</AlertTitle>
                  <AlertDescription>
                    Your role does not allow changing organization settings.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="danger" className="pt-4">
          <Card className="ring-destructive/30">
            <CardHeader>
              <CardTitle>Delete organization</CardTitle>
              <CardDescription>
                Permanently remove this organization and its data.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {canDelete ? (
                <DeleteOrganizationForm slug={context.activeOrganization.slug} />
              ) : (
                <Alert variant="destructive">
                  <AlertTitle>Owner only</AlertTitle>
                  <AlertDescription>
                    Only an organization owner can delete this workspace.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
