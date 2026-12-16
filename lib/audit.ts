import { and, count, desc, eq, gte, lte } from "drizzle-orm";
import { db } from "@/lib/db";
import { auditLogs, user } from "@/lib/db/schema";
import { log } from "@/lib/logger";

export type AuditEventInput = {
  actorId?: string | null;
  organizationId?: string | null;
  action: string;
  targetType?: string | null;
  targetId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  metadata?: Record<string, unknown>;
};

export async function writeAuditEvent(input: AuditEventInput) {
  try {
    await db.insert(auditLogs).values({
      id: crypto.randomUUID(),
      actorId: input.actorId ?? null,
      organizationId: input.organizationId ?? null,
      action: input.action,
      targetType: input.targetType ?? null,
      targetId: input.targetId ?? null,
      ipAddress: input.ipAddress ?? null,
      userAgent: input.userAgent ?? null,
      metadata: input.metadata ?? {},
    });
  } catch (error) {
    log("error", "Failed to write audit event", {
      action: input.action,
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

export type AuditQuery = {
  organizationId: string;
  action?: string;
  actorId?: string;
  from?: string;
  to?: string;
  page?: number;
  pageSize?: number;
};

export async function queryAuditLogs(query: AuditQuery) {
  const pageSize = Math.min(Math.max(query.pageSize ?? 20, 1), 100);
  const page = Math.max(query.page ?? 1, 1);
  const conditions = [eq(auditLogs.organizationId, query.organizationId)];

  if (query.action) {
    conditions.push(eq(auditLogs.action, query.action));
  }
  if (query.actorId) {
    conditions.push(eq(auditLogs.actorId, query.actorId));
  }
  if (query.from) {
    const from = new Date(query.from);
    if (!Number.isNaN(from.getTime())) {
      conditions.push(gte(auditLogs.createdAt, from));
    }
  }
  if (query.to) {
    const to = new Date(query.to);
    if (!Number.isNaN(to.getTime())) {
      conditions.push(lte(auditLogs.createdAt, to));
    }
  }

  const where = and(...conditions);
  const [rows, totalRows] = await Promise.all([
    db
      .select({
        id: auditLogs.id,
        actorId: auditLogs.actorId,
        actorName: user.name,
        actorEmail: user.email,
        organizationId: auditLogs.organizationId,
        action: auditLogs.action,
        targetType: auditLogs.targetType,
        targetId: auditLogs.targetId,
        ipAddress: auditLogs.ipAddress,
        userAgent: auditLogs.userAgent,
        metadata: auditLogs.metadata,
        createdAt: auditLogs.createdAt,
      })
      .from(auditLogs)
      .leftJoin(user, eq(auditLogs.actorId, user.id))
      .where(where)
      .orderBy(desc(auditLogs.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ value: count() }).from(auditLogs).where(where),
  ]);

  const total = Number(totalRows[0]?.value ?? 0);
  return {
    rows,
    total,
    page,
    pageSize,
    totalPages: Math.max(Math.ceil(total / pageSize), 1),
  };
}
