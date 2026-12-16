import { and, desc, eq } from "drizzle-orm";
import { MailIcon } from "lucide-react";
import { redirect } from "next/navigation";
import {
  cancelInvitationAction,
  removeMemberAction,
} from "@/actions/organization";
import { InviteMemberForm } from "@/components/members/invite-member-form";
import { MemberRoleForm } from "@/components/members/member-role-form";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { can, roleLabels, isAppRole } from "@/lib/auth/permissions";
import { db } from "@/lib/db";
import { invitation, member, user } from "@/lib/db/schema";
import { getOrganizationContext } from "@/lib/session";

export const instant = false;
export const metadata = { title: "Members" };

export default async function MembersPage() {
  const context = await getOrganizationContext();
  if (!context.activeOrganization || !context.activeMember) {
    redirect("/onboarding");
  }

  const organizationId = context.activeOrganization.id;
  const role = context.role ?? "member";
  const canManageMembers = can(role, "member:update");
  const canInvite = can(role, "invitation:create");
  const canAssignOwner = can(role, "organization:delete");

  const [memberRows, invitationRows] = await Promise.all([
    db
      .select({
        memberId: member.id,
        userId: user.id,
        name: user.name,
        email: user.email,
        role: member.role,
        createdAt: member.createdAt,
      })
      .from(member)
      .innerJoin(user, eq(member.userId, user.id))
      .where(eq(member.organizationId, organizationId))
      .orderBy(member.createdAt),
    db
      .select({
        id: invitation.id,
        email: invitation.email,
        role: invitation.role,
        expiresAt: invitation.expiresAt,
        createdAt: invitation.createdAt,
      })
      .from(invitation)
      .where(
        and(
          eq(invitation.organizationId, organizationId),
          eq(invitation.status, "pending"),
        ),
      )
      .orderBy(desc(invitation.createdAt)),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Members
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage membership, roles and invitations for {context.activeOrganization.name}.
        </p>
      </div>

      {canInvite ? (
        <Card>
          <CardHeader>
            <CardTitle>Invite a member</CardTitle>
            <CardDescription>
              Send an email invitation with a role. Invitations expire in 7 days.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <InviteMemberForm />
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Organization members</CardTitle>
          <CardDescription>
            {memberRows.length} member{memberRows.length === 1 ? "" : "s"} in this workspace.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table aria-label="Organization members">
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Joined</TableHead>
                {canManageMembers ? <TableHead className="text-right">Actions</TableHead> : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {memberRows.map((row) => {
                const isSelf = row.userId === context.user.id;
                const editable =
                  canManageMembers &&
                  !isSelf &&
                  (row.role !== "owner" || canAssignOwner);
                const displayRole = isAppRole(row.role)
                  ? roleLabels[row.role]
                  : row.role;
                return (
                  <TableRow key={row.memberId}>
                    <TableCell className="font-medium">
                      {row.name}
                      {isSelf ? (
                        <Badge variant="outline" className="ml-2">
                          You
                        </Badge>
                      ) : null}
                    </TableCell>
                    <TableCell>{row.email}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{displayRole}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {row.createdAt.toLocaleDateString("en-US", {
                        dateStyle: "medium",
                      })}
                    </TableCell>
                    {canManageMembers ? (
                      <TableCell>
                        {editable ? (
                          <div className="flex flex-wrap items-center justify-end gap-2">
                            <MemberRoleForm
                              memberId={row.memberId}
                              currentRole={row.role}
                              canAssignOwner={canAssignOwner}
                            />
                            <form action={removeMemberAction}>
                              <input type="hidden" name="memberId" value={row.memberId} />
                              <Button type="submit" size="sm" variant="destructive">
                                Remove
                              </Button>
                            </form>
                          </div>
                        ) : (
                          <span className="block text-right text-xs text-muted-foreground">
                            {isSelf ? "Current user" : "Protected"}
                          </span>
                        )}
                      </TableCell>
                    ) : null}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {canInvite ? (
        <Card>
          <CardHeader>
            <CardTitle>Pending invitations</CardTitle>
            <CardDescription>
              Invitations waiting to be accepted.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {invitationRows.length === 0 ? (
              <Empty className="border">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <MailIcon />
                  </EmptyMedia>
                  <EmptyTitle>No pending invitations</EmptyTitle>
                  <EmptyDescription>
                    Invitations you send will stay here until they are accepted
                    or expire.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <Table aria-label="Pending invitations">
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Expires</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invitationRows.map((invite) => (
                    <TableRow key={invite.id}>
                      <TableCell>{invite.email}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="capitalize">
                          {invite.role ?? "member"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {invite.expiresAt.toLocaleString("en-US", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </TableCell>
                      <TableCell className="text-right">
                        <form action={cancelInvitationAction}>
                          <input type="hidden" name="invitationId" value={invite.id} />
                          <Button type="submit" size="sm" variant="outline">
                            Cancel
                          </Button>
                        </form>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
