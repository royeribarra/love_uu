import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
import type { Db } from "./types";

function create(): Db {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta DATABASE_URL. En local usa `npm run dev:local`.");
  const host = new URL(url).hostname;
  // Neon por HTTP en producción; Postgres normal (o la base local de desarrollo) por TCP.
  if (host.endsWith(".neon.tech")) return drizzleNeon(neon(url), { schema });
  return drizzlePg(new Pool({ connectionString: url, max: 1 }), { schema }) as unknown as Db;
}

const g = globalThis as { __loveuuDb?: Db };

/** Una sola conexión por proceso (también entre recargas en desarrollo). */
export async function getDb(): Promise<Db> {
  return (g.__loveuuDb ??= create());
}
