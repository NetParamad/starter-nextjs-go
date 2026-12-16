import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { organization } from "better-auth/plugins";
import { genericOAuth } from "better-auth/plugins/generic-oauth";
import { writeAuditEvent } from "@/lib/audit";
import { ac, roles } from "@/lib/auth/permissions";
import { db } from "@/lib/db";
import * as schema from "@/lib/db/schema";
import {
  sendOrganizationInvitationEmail,
  sendPasswordResetEmail,
} from "@/lib/email";
import { getAppUrl, getEnv, isOidcEnabled } from "@/lib/env";

const env = getEnv();

export const auth = betterAuth({
  appName: "Enterprise Starter",
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    resetPasswordTokenExpiresIn: 60 * 60,
    revokeSessionsOnPasswordReset: true,
    async sendResetPassword({ user, token }) {
      await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        link: `${getAppUrl()}/reset-password?token=${encodeURIComponent(token)}`,
      });
    },
    async onPasswordReset({ user }) {
      await writeAuditEvent({
        actorId: user.id,
        action: "auth.password_reset.completed",
        targetType: "user",
        targetId: user.id,
      });
    },
  },
  databaseHooks: {
    session: {
      create: {
        async after(session) {
          await writeAuditEvent({
            actorId: session.userId,
            action: "auth.signed_in",
            targetType: "session",
            targetId: session.id,
            ipAddress: session.ipAddress ?? null,
            userAgent: session.userAgent ?? null,
          });
        },
      },
    },
  },
  trustedOrigins: [new URL(getAppUrl()).origin],
  plugins: [
    organization({
      ac,
      roles,
      creatorRole: "owner",
      invitationExpiresIn: 60 * 60 * 24 * 7,
      async sendInvitationEmail(data) {
        await sendOrganizationInvitationEmail({
          to: data.email,
          inviterName: data.inviter.user.name,
          organizationName: data.organization.name,
          role: data.role,
          link: `${getAppUrl()}/accept-invitation/${encodeURIComponent(data.id)}`,
        });
      },
      organizationHooks: {
        async afterCreateOrganization({ organization, user, member }) {
          await writeAuditEvent({
            actorId: user.id,
            organizationId: organization.id,
            action: "organization.created",
            targetType: "organization",
            targetId: organization.id,
            metadata: {
              name: organization.name,
              slug: organization.slug,
              role: member.role,
            },
          });
        },
        async afterUpdateOrganization({ organization, user }) {
          if (!organization) return;
          await writeAuditEvent({
            actorId: user.id,
            organizationId: organization.id,
            action: "organization.updated",
            targetType: "organization",
            targetId: organization.id,
            metadata: {
              name: organization.name,
              slug: organization.slug,
            },
          });
        },
        async afterDeleteOrganization({ organization, user }) {
          await writeAuditEvent({
            actorId: user.id,
            organizationId: null,
            action: "organization.deleted",
            targetType: "organization",
            targetId: organization.id,
            metadata: {
              organizationId: organization.id,
              name: organization.name,
            },
          });
        },
        async afterCreateInvitation({ invitation, inviter, organization }) {
          await writeAuditEvent({
            actorId: inviter.id,
            organizationId: organization.id,
            action: "invitation.created",
            targetType: "invitation",
            targetId: invitation.id,
            metadata: {
              email: invitation.email,
              role: invitation.role,
            },
          });
        },
        async afterAcceptInvitation({ invitation, member, user, organization }) {
          await writeAuditEvent({
            actorId: user.id,
            organizationId: organization.id,
            action: "invitation.accepted",
            targetType: "member",
            targetId: member.id,
            metadata: {
              invitationId: invitation.id,
              role: member.role,
            },
          });
        },
        async afterRejectInvitation({ invitation, user, organization }) {
          await writeAuditEvent({
            actorId: user.id,
            organizationId: organization.id,
            action: "invitation.rejected",
            targetType: "invitation",
            targetId: invitation.id,
          });
        },
        async afterCancelInvitation({ invitation, cancelledBy, organization }) {
          await writeAuditEvent({
            actorId: cancelledBy.id,
            organizationId: organization.id,
            action: "invitation.canceled",
            targetType: "invitation",
            targetId: invitation.id,
          });
        },
        async afterUpdateMemberRole({ member, previousRole, user, organization }) {
          await writeAuditEvent({
            actorId: user.id,
            organizationId: organization.id,
            action: "member.role_updated",
            targetType: "member",
            targetId: member.id,
            metadata: {
              userId: member.userId,
              previousRole,
              role: member.role,
            },
          });
        },
        async afterRemoveMember({ member, user, organization }) {
          await writeAuditEvent({
            actorId: user.id,
            organizationId: organization.id,
            action: "member.removed",
            targetType: "member",
            targetId: member.id,
            metadata: {
              removedUserId: member.userId,
              role: member.role,
            },
          });
        },
      },
    }),
    ...(isOidcEnabled()
      ? [
          genericOAuth({
            config: [
              {
                providerId: "oidc",
                name: env.OIDC_PROVIDER_NAME,
                discoveryUrl: `${env.OIDC_ISSUER!.replace(/\/$/, "")}/.well-known/openid-configuration`,
                clientId: env.OIDC_CLIENT_ID!,
                clientSecret: env.OIDC_CLIENT_SECRET,
                scopes: ["openid", "email", "profile"],
              },
            ],
          }),
        ]
      : []),
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
