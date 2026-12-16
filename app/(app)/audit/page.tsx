import Link from "next/link";
import { redirect } from "next/navigation";
import { ScrollTextIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { queryAuditLogs } from "@/lib/audit";
import { can } from "@/lib/auth/permissions";
import { getOrganizationContext } from "@/lib/session";
import { cn } from "@/lib/utils";

export const instant = false;
export const metadata = { title: "Audit log" };

function param(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

function buildQuery(base: Record<string, string | undefined>, page: number) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(base)) {
    if (value) params.set(key, value);
  }
  params.set("page", String(page));
  return `?${params.toString()}`;
}

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const context = await getOrganizationContext();
  if (!context.activeOrganization) {
    redirect("/onboarding");
  }
  if (!can(context.role ?? "", "audit:read")) {
    redirect("/dashboard");
  }

  const params = await searchParams;
  const action = param(params.action);
  const actorId = param(params.actorId);
  const from = param(params.from);
  const to = param(params.to);
  const page = Math.max(Number(param(params.page) ?? "1") || 1, 1);

  const result = await queryAuditLogs({
    organizationId: context.activeOrganization.id,
    action,
    actorId,
    from,
    to,
    page,
  });

  const filterBase = { action, actorId, from, to };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Audit log
        </h1>
        <p className="text-sm text-muted-foreground">
          Append-only record of security and administrative events for{" "}
          {context.activeOrganization.name}.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filter events</CardTitle>
          <CardDescription>
            Filter by action, actor user ID, or date range.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form method="get" className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Field>
                <FieldLabel htmlFor="action">Action</FieldLabel>
                <Input
                  id="action"
                  name="action"
                  defaultValue={action}
                  placeholder="member.role_updated"
                  autoComplete="off"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="actorId">Actor ID</FieldLabel>
                <Input
                  id="actorId"
                  name="actorId"
                  defaultValue={actorId}
                  placeholder="User ID"
                  autoComplete="off"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="from">From</FieldLabel>
                <Input id="from" name="from" type="date" defaultValue={from} />
              </Field>
              <Field>
                <FieldLabel htmlFor="to">To</FieldLabel>
                <Input id="to" name="to" type="date" defaultValue={to} />
              </Field>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button type="submit">Apply filters</Button>
              <Link
                href="/audit"
                className={cn(buttonVariants({ variant: "ghost" }))}
              >
                Clear
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Events</CardTitle>
          <CardDescription>
            {result.total} total event{result.total === 1 ? "" : "s"} · page{" "}
            {result.page} of {result.totalPages}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {result.rows.length === 0 ? (
            <Empty className="border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ScrollTextIcon />
                </EmptyMedia>
                <EmptyTitle>No audit events match</EmptyTitle>
                <EmptyDescription>
                  Try a wider date range or clear the action and actor filters.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Link
                  href="/audit"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                  )}
                >
                  Clear filters
                </Link>
              </EmptyContent>
            </Empty>
          ) : (
            <Table aria-label="Audit events">
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Actor</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>IP</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.rows.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell className="text-muted-foreground">
                      {event.createdAt.toLocaleString("en-US", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{event.action}</Badge>
                    </TableCell>
                    <TableCell>
                      {event.actorEmail ?? event.actorId ?? "System"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {event.targetType
                        ? `${event.targetType}${event.targetId ? `:${event.targetId}` : ""}`
                        : "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {event.ipAddress ?? "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          <div className="flex items-center justify-between">
            {result.page > 1 ? (
              <Link
                href={`/audit${buildQuery(filterBase, result.page - 1)}`}
                scroll={false}
                className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
              >
                Previous
              </Link>
            ) : (
              <span />
            )}
            {result.page < result.totalPages ? (
              <Link
                href={`/audit${buildQuery(filterBase, result.page + 1)}`}
                scroll={false}
                className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
              >
                Next
              </Link>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
