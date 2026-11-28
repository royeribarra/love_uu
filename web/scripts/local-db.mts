/**
 * Base de datos local para desarrollo, sin cuentas: Postgres (PGlite) guardado en .data/
 * y aplicando las migraciones. Uso: npm run dev:local
 */
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

const root = path.join(import.meta.dirname, "..");
const dir = path.join(root, ".data", "pglite");
fs.mkdirSync(dir, { recursive: true });

const db = await PGlite.create(dir);
await migrate(drizzle(db), { migrationsFolder: path.join(root, "drizzle") });

const port = Number(process.env.LOCAL_DB_PORT ?? 54329);
const server = new PGLiteSocketServer({ db, port, host: "127.0.0.1", maxConnections: 8 });
await server.start();
console.log(`Base local lista: postgres://postgres@127.0.0.1:${port}/postgres`);

const stop = async () => {
  await server.stop();
  await db.close();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
