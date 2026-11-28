import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import type * as schema from "./schema";

/** Cualquier driver de Drizzle para Postgres (Neon en producción, PGlite en pruebas). */
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;
