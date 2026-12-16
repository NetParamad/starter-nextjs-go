import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { invitation, organization } from "@/lib/db/schema";

export async function getInvitationDetails(id: string) {
  const rows = await db
    .select({
      id: invitation.id,
      email: invitation.email,
      role: invitation.role,
      status: invitation.status,
      expiresAt: invitation.expiresAt,
      organizationId: invitation.organizationId,
      organizationName: organization.name,
    })
    .from(invitation)
    .innerJoin(organization, eq(invitation.organizationId, organization.id))
    .where(eq(invitation.id, id))
    .limit(1);

  return rows[0] ?? null;
}
