import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { getEnv } from "@/lib/env";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { starterPool?: Pool };

export const pool =
  globalForDb.starterPool ??
  new Pool({
    connectionString: getEnv().DATABASE_URL,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.starterPool = pool;
}

export const db = drizzle(pool, { schema });
export type Database = typeof db;
