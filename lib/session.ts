import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export async function getCurrentSession() {
  return auth.api.getSession({ headers: await headers() });
}

export async function requireSession() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/sign-in");
  }
  return session;
}

export async function getOrganizationContext() {
  const session = await requireSession();
  const requestHeaders = await headers();
  const organizations =
    (await auth.api.listOrganizations({ headers: requestHeaders })) ?? [];
  const activeOrganizationId = session.session.activeOrganizationId;
  const activeOrganization =
    organizations.find((org) => org.id === activeOrganizationId) ?? null;

  let activeMember = null;
  if (activeOrganization) {
    activeMember = await auth.api.getActiveMember({ headers: requestHeaders });
  }

  return {
    session,
    user: session.user,
    organizations,
    activeOrganization,
    activeMember,
    role: activeMember?.role ?? null,
  };
}
