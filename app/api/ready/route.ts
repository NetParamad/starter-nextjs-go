import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { log } from "@/lib/logger";

export async function GET() {
  try {
    await db.execute(sql`select 1`);
    return Response.json({ status: "ready" });
  } catch (error) {
    log("error", "Readiness check failed", {
      error: error instanceof Error ? error.message : String(error),
    });
    return Response.json({ status: "not-ready" }, { status: 503 });
  }
}
