import { and, count, desc, eq, gte } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  ActivityIcon,
  Building2Icon,
  ClockIcon,
  MailIcon,
  ShieldCheckIcon,
  UsersIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { db } from "@/lib/db";
import { auditLogs, invitation, member } from "@/lib/db/schema";
import { getOrganizationContext } from "@/lib/session";
import { hoursAgo } from "@/lib/time";

export const instant = false;
export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const context = await getOrganizationContext();
  if (!context.activeOrganization) {
    redirect("/onboarding");
  }

  const organizationId = context.activeOrganization.id;
  const since = hoursAgo(24);

  const [memberCount, pendingInvitations, recentAuditEvents, recentAudit] =
    await Promise.all([
      db
        .select({ value: count() })
        .from(member)
        .where(eq(member.organizationId, organizationId)),
      db
        .select({ value: count() })
        .from(invitation)
        .where(
          and(
            eq(invitation.organizationId, organizationId),
            eq(invitation.status, "pending"),
          ),
        ),
      db
        .select({ value: count() })
        .from(auditLogs)
        .where(
          and(
            eq(auditLogs.organizationId, organizationId),
            gte(auditLogs.createdAt, since),
          ),
        ),
      db
        .select({
          id: auditLogs.id,
          action: auditLogs.action,
          createdAt: auditLogs.createdAt,
        })
        .from(auditLogs)
        .where(eq(auditLogs.organizationId, organizationId))
        .orderBy(desc(auditLogs.createdAt))
        .limit(5),
    ]);

  const requestHeaders = await headers();
  const requestId = requestHeaders.get("x-request-id");

  const stats = [
    {
      title: "Members",
      value: Number(memberCount[0]?.value ?? 0),
      description: "People in this organization",
      icon: UsersIcon,
    },
    {
      title: "Pending invitations",
      value: Number(pendingInvitations[0]?.value ?? 0),
      description: "Invitations awaiting acceptance",
      icon: MailIcon,
    },
    {
      title: "Audit events (24h)",
      value: Number(recentAuditEvents[0]?.value ?? 0),
      description: "Recorded security and admin events",
      icon: ActivityIcon,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Dashboard
        </h1>
        <p className="text-sm text-muted-foreground">
          Overview for {context.activeOrganization.name}.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Icon className="size-4 text-muted-foreground" />
                  {stat.title}
                </CardTitle>
                <CardDescription>{stat.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="font-heading text-3xl font-semibold">
                  {stat.value}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
            <CardDescription>
              Latest audit events in this organization.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {recentAudit.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No audit events recorded yet.
              </p>
            ) : (
              recentAudit.map((event) => (
                <div
                  key={event.id}
                  className="flex items-center justify-between gap-3 rounded-lg border p-3"
                >
                  <div className="flex items-center gap-2">
                    <ClockIcon className="size-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{event.action}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {event.createdAt.toLocaleString("en-US", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Workspace</CardTitle>
            <CardDescription>Current organization context.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Building2Icon className="size-4 text-muted-foreground" />
              <span className="font-medium">
                {context.activeOrganization.name}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheckIcon className="size-4 text-muted-foreground" />
              <span>Role</span>
              <Badge variant="secondary" className="ml-auto capitalize">
                {context.role}
              </Badge>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Request ID</span>
              <code className="max-w-40 truncate rounded bg-muted px-1.5 py-0.5 text-xs">
                {requestId ?? "—"}
              </code>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
