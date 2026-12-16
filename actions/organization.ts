"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";
import { writeAuditEvent } from "@/lib/audit";
import { auth } from "@/lib/auth";
// writeAuditEvent is used for invite account creation events.
import { db } from "@/lib/db";
import { invitation, member, session as sessionTable } from "@/lib/db/schema";
import { getInvitationDetails } from "@/lib/invitations";
import { getRequestMeta, log } from "@/lib/logger";
import { slugify } from "@/lib/slug";

const organizationSchema = z.object({
  name: z.string().trim().min(2, "Organization name must be at least 2 characters"),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens"),
});

const invitationSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  role: z.enum(["admin", "member", "viewer"]),
});

const roleSchema = z.object({
  memberId: z.string().min(1),
  role: z.enum(["owner", "admin", "member", "viewer"]),
});

async function getSessionAndHeaders() {
  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders });
  if (!session?.session.activeOrganizationId) {
    redirect("/onboarding");
  }
  const activeMember = await auth.api.getActiveMember({ headers: requestHeaders });
  return {
    requestHeaders,
    session,
    organizationId: session.session.activeOrganizationId,
    role: activeMember?.role ?? "member",
  };
}

export async function createOrganizationAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const name = String(formData.get("name") ?? "");
  const slugInput = String(formData.get("slug") ?? "").trim();
  const parsed = organizationSchema.safeParse({
    name,
    slug: slugInput || slugify(name),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const created = await auth.api.createOrganization({
      body: {
        name: parsed.data.name,
        slug: parsed.data.slug,
        keepCurrentActiveOrganization: false,
      },
      headers: await headers(),
    });
    if (created?.id) {
      await auth.api.setActiveOrganization({
        body: { organizationId: created.id },
        headers: await headers(),
      });
    }
  } catch (error) {
    log("warn", "Create organization failed", {
      error: error instanceof Error ? error.message : String(error),
    });
    return { error: "Could not create organization. The slug may already be in use." };
  }

  return { success: "Organization created." };
}

export async function setActiveOrganizationAction(organizationId: string) {
  if (!organizationId) return { error: "Missing organization" };
  const requestHeaders = await headers();
  try {
    await auth.api.setActiveOrganization({
      body: { organizationId },
      headers: requestHeaders,
    });
  } catch (error) {
    log("warn", "Set active organization failed", {
      organizationId,
      error: error instanceof Error ? error.message : String(error),
    });
    return { error: "Could not switch organization" };
  }
  revalidatePath("/", "layout");
  return { success: true };
}

export async function inviteMemberAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = invitationSchema.safeParse({
    email: formData.get("email"),
    role: formData.get("role"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { requestHeaders, organizationId } = await getSessionAndHeaders();
  const email = parsed.data.email.trim().toLowerCase();

  try {
    await auth.api.createInvitation({
      body: {
        email,
        role: parsed.data.role,
        organizationId,
        resend: true,
      },
      headers: requestHeaders,
    });
  } catch (error) {
    log("warn", "Invite member failed", {
      email,
      error: error instanceof Error ? error.message : String(error),
    });
    return { error: "Could not send invitation." };
  }

  revalidatePath("/members");
  return { success: `Invitation sent to ${email}.` };
}

export async function cancelInvitationAction(formData: FormData) {
  const invitationId = String(formData.get("invitationId") ?? "");
  if (!invitationId) return;
  const { requestHeaders } = await getSessionAndHeaders();
  try {
    await auth.api.cancelInvitation({
      body: { invitationId },
      headers: requestHeaders,
    });
  } catch (error) {
    log("warn", "Cancel invitation failed", {
      invitationId,
      error: error instanceof Error ? error.message : String(error),
    });
  }
  revalidatePath("/members");
}

export async function updateMemberRoleAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = roleSchema.safeParse({
    memberId: formData.get("memberId"),
    role: formData.get("role"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { requestHeaders, organizationId, role: actorRole } =
    await getSessionAndHeaders();

  if (parsed.data.role === "owner" && actorRole !== "owner") {
    return { error: "Only an owner can assign the owner role." };
  }

  try {
    await auth.api.updateMemberRole({
      body: {
        memberId: parsed.data.memberId,
        role: parsed.data.role,
        organizationId,
      },
      headers: requestHeaders,
    });
  } catch (error) {
    log("warn", "Update member role failed", {
      memberId: parsed.data.memberId,
      error: error instanceof Error ? error.message : String(error),
    });
    return { error: "Could not update member role." };
  }

  revalidatePath("/members");
  return { success: "Member role updated." };
}

export async function removeMemberAction(formData: FormData) {
  const memberId = String(formData.get("memberId") ?? "");
  if (!memberId) return;
  const { requestHeaders, organizationId } = await getSessionAndHeaders();
  try {
    await auth.api.removeMember({
      body: { memberIdOrEmail: memberId, organizationId },
      headers: requestHeaders,
    });
  } catch (error) {
    log("warn", "Remove member failed", {
      memberId,
      error: error instanceof Error ? error.message : String(error),
    });
  }
  revalidatePath("/members");
}

export async function updateOrganizationAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = organizationSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { requestHeaders, organizationId } = await getSessionAndHeaders();
  try {
    await auth.api.updateOrganization({
      body: {
        organizationId,
        data: parsed.data,
      },
      headers: requestHeaders,
    });
  } catch (error) {
    log("warn", "Update organization failed", {
      error: error instanceof Error ? error.message : String(error),
    });
    return { error: "Could not update organization." };
  }

  revalidatePath("/", "layout");
  return { success: "Organization updated." };
}

export async function deleteOrganizationAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const confirmation = String(formData.get("confirmation") ?? "").trim();
  const { requestHeaders, organizationId } = await getSessionAndHeaders();
  const organizations =
    (await auth.api.listOrganizations({ headers: requestHeaders })) ?? [];
  const active =
    organizations.find((org) => org.id === organizationId) ?? null;
  if (!active) return { error: "Organization not found." };
  if (confirmation !== active.slug) {
    return { error: `Type "${active.slug}" to confirm deletion.` };
  }

  try {
    await auth.api.deleteOrganization({
      body: { organizationId },
      headers: requestHeaders,
    });
  } catch (error) {
    log("warn", "Delete organization failed", {
      organizationId,
      error: error instanceof Error ? error.message : String(error),
    });
    return { error: "Could not delete organization." };
  }

  return { success: "Organization deleted." };
}

export async function acceptInvitationAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const invitationId = String(formData.get("invitationId") ?? "");
  if (!invitationId) return { error: "Missing invitation." };
  const requestHeaders = await headers();
  try {
    await auth.api.acceptInvitation({
      body: { invitationId },
      headers: requestHeaders,
    });
  } catch (error) {
    log("warn", "Accept invitation failed", {
      invitationId,
      error: error instanceof Error ? error.message : String(error),
    });
    return { error: "This invitation is invalid, expired, or belongs to another email." };
  }
  redirect("/dashboard");
}

const inviteSignUpSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export async function createInvitedAccountAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const invitationId = String(formData.get("invitationId") ?? "");
  const parsed = inviteSignUpSchema.safeParse({
    name: formData.get("name"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  if (!invitationId) return { error: "Missing invitation." };

  const invite = await getInvitationDetails(invitationId);
  if (
    !invite ||
    invite.status !== "pending" ||
    invite.expiresAt.getTime() < Date.now()
  ) {
    return { error: "This invitation is invalid or has expired." };
  }

  const requestHeaders = await headers();
  const email = invite.email.toLowerCase();
  const existing = await auth.api
    .getSession({ headers: requestHeaders })
    .catch(() => null);

  if (existing && existing.user.email.toLowerCase() !== email) {
    return { error: "You are signed in with a different email address." };
  }

  try {
    const ctx = await auth.$context;
    const existingUser = await ctx.internalAdapter.findUserByEmail(email);
    let userId = existingUser?.user.id;

    if (!userId) {
      const hashedPassword = await ctx.password.hash(parsed.data.password);
      const createdUser = await ctx.internalAdapter.createUser(
        {
          name: parsed.data.name,
          email,
          emailVerified: false,
        },
        { method: "email-password" },
      );
      userId = createdUser.id;
      await ctx.internalAdapter.linkAccount({
        userId,
        providerId: "credential",
        accountId: userId,
        password: hashedPassword,
      });
      await writeAuditEvent({
        actorId: userId,
        organizationId: invite.organizationId,
        action: "auth.user_created",
        targetType: "user",
        targetId: userId,
        metadata: { via: "invitation", email },
        ...getRequestMeta(requestHeaders),
      });
    }

    const accepted = await db.transaction(async (tx) => {
      const updated = await tx
        .update(invitation)
        .set({ status: "accepted" })
        .where(
          and(eq(invitation.id, invitationId), eq(invitation.status, "pending")),
        )
        .returning({ id: invitation.id });
      if (updated.length === 0) {
        throw new Error("Invitation is no longer pending");
      }

      const memberId = crypto.randomUUID();
      await tx.insert(member).values({
        id: memberId,
        organizationId: invite.organizationId,
        userId,
        role: invite.role ?? "member",
        createdAt: new Date(),
      });
      return memberId;
    });

    await writeAuditEvent({
      actorId: userId,
      organizationId: invite.organizationId,
      action: "invitation.accepted",
      targetType: "member",
      targetId: accepted,
      metadata: { invitationId, role: invite.role },
      ...getRequestMeta(requestHeaders),
    });

    const signedIn = await auth.api.signInEmail({
      body: { email, password: parsed.data.password },
      headers: requestHeaders,
    });
    if (signedIn?.token) {
      await db
        .update(sessionTable)
        .set({ activeOrganizationId: invite.organizationId })
        .where(eq(sessionTable.token, signedIn.token));
    }
  } catch (error) {
    log("warn", "Create invited account failed", {
      invitationId,
      error: error instanceof Error ? error.message : String(error),
    });
    return { error: "Could not accept this invitation. Please try again." };
  }

  redirect("/dashboard");
}
