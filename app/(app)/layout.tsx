import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { getOrganizationContext } from "@/lib/session";

export const instant = false;

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const context = await getOrganizationContext();
  if (!context.activeOrganization || !context.activeMember) {
    redirect("/onboarding");
  }

  return (
    <AppShell
      user={{ name: context.user.name, email: context.user.email }}
      organizations={context.organizations.map((org) => ({
        id: org.id,
        name: org.name,
        slug: org.slug,
      }))}
      activeOrganization={{
        id: context.activeOrganization.id,
        name: context.activeOrganization.name,
        slug: context.activeOrganization.slug,
      }}
      role={context.role ?? "member"}
    >
      {children}
    </AppShell>
  );
}
