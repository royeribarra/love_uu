/**
 * Datos de ejemplo para ver todas las pantallas. Uso: npm run seed  (con `npm run dev:local` corriendo)
 * `npm run seed -- --reset` borra todo antes. Entra con el nombre en "Modo de prueba".
 */
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "../src/db/schema";
import type { Db } from "../src/db/types";
import { closeSpace } from "../src/lib/closing";
import {
  acceptRules,
  createCouple,
  createPet,
  getFlowState,
  joinCouple,
  updateProfile,
  upsertGoogleUser,
} from "../src/lib/couple";
import { addDays, todayLima } from "../src/lib/dates";
import { sendMessage } from "../src/lib/chat";
import { addMilestone, createMemory } from "../src/lib/memories";
import { saveMood } from "../src/lib/mood";
import { createPayment } from "../src/lib/payments";
import { answerQuestion } from "../src/lib/question";

try {
  process.loadEnvFile(".env.local");
} catch {}
const url = process.env.DATABASE_URL;
if (!url || new URL(url).hostname.endsWith(".neon.tech") || process.env.NODE_ENV === "production") {
  throw new Error("El seed solo corre contra la base local (npm run dev:local).");
}
const pool = new Pool({ connectionString: url, max: 1 });
const db = drizzle(pool, { schema }) as unknown as Db;

if (process.argv.includes("--reset")) {
  const res = await pool.query(
    "select tablename from pg_tables where schemaname='public' and tablename not like '\\_\\_%'",
  );
  const names = res.rows.map((r) => `"${r.tablename}"`).filter((n) => !/drizzle|"questions"|"plan_cards"/.test(n)); // las preguntas y tarjetas vienen de la migración
  await pool.query(`truncate ${names.join(",")} restart identity cascade`);
  console.log("Base vaciada.");
}

const exists = await pool.query("select 1 from users where google_id = 'fake:luis'");
if (exists.rowCount) {
  console.log("Ya hay datos de ejemplo. Usa `npm run seed -- --reset` para empezar de cero.");
  await pool.end();
  process.exit(0);
}

const user = async (name: string, birth: string | null) => {
  const id = await upsertGoogleUser(db, {
    googleId: `fake:${name.toLowerCase()}`,
    email: `${name.toLowerCase()}@fake.local`,
    name,
  });
  if (birth) await updateProfile(db, id, { name, birthDate: birth });
  return id;
};
const pair = async (a: string, b: string, since: string, pet: string) => {
  const x = await user(a, "2003-04-12");
  const y = await user(b, "2002-09-30");
  const coupleId = await createCouple(db, x, since);
  await acceptRules(db, x, coupleId);
  await joinCouple(db, y, (await getFlowState(db, x))!.couple!.inviteCode);
  await createPet(db, coupleId, "dog", pet);
  return { x, y, coupleId };
};

const today = todayLima();

/* Luis y Ana: pareja activa con racha, chat, recuerdos y un pago pendiente */
const { x: luis, y: ana, coupleId } = await pair("Luis", "Ana", "2025-03-25", "Pancho");
for (let i = 4; i >= 1; i--) {
  const day = addDays(today, -i);
  await answerQuestion(db, { coupleId, userId: luis, today: day, body: "Tu risa por las mañanas." });
  await answerQuestion(db, { coupleId, userId: ana, today: day, body: "Cuando me abrazas sin avisar." });
}
await answerQuestion(db, { coupleId, userId: luis, today, body: "Ir a Paracas sin plan." }); // Ana aún no
await saveMood(db, { userId: luis, day: today, mood: "feliz", note: "Buen día en la u." });
await saveMood(db, { userId: ana, day: today, needsCare: true });
for (const [who, body] of [
  [ana, "Buenos días ❤"],
  [luis, "Buenos días mi amor, ¿dormiste bien?"],
  [ana, "Sí, pero soñé que adoptábamos otro perrito"],
  [luis, "Jaja, Pancho se pondría celoso"],
] as const) {
  await sendMessage(db, { coupleId, senderId: who, body });
}
await createMemory(db, {
  coupleId,
  authorId: luis,
  title: "Nuestra primera salida",
  note: "Cine y helado en Miraflores.",
  occurredOn: "2025-04-02",
  photoIds: [],
});
await addMilestone(db, { coupleId, key: "streak-3", title: "¡3 días de racha!", day: addDays(today, -1) });
await createPayment(db, { coupleId, userId: luis, product: "plus_monthly", operationCode: "12345678", yapeName: "Luis P." });

/* Sofi: espera a su pareja (código de invitación) */
const sofi = await user("Sofi", "2004-01-20");
await createCouple(db, sofi, "2026-01-10");

/* Mateo y Valeria: espacio cerrado (cápsula y Modo yo). Entra como Valeria. */
const m = await pair("Mateo", "Valeria", "2024-08-15", "Luna");
await closeSpace(db, { coupleId: m.coupleId, userId: m.x, farewell: "Gracias por todo." });

/* Nuevo: sin perfil (onboarding) y Admin */
await user("Nuevo", null);
await user("Admin", "1995-05-05");

console.log(`Listo. Entra con "Modo de prueba" escribiendo el nombre:
  Luis / Ana   pareja activa (Ana aún no responde la pregunta de hoy)
  Sofi         esperando a su pareja
  Valeria      espacio cerrado (cápsula, Modo yo); Mateo es quien cerró
  Nuevo        recién registrado, sin perfil
  Admin        panel /admin/pagos (requiere ADMIN_EMAILS=admin@fake.local)`);
await pool.end();
