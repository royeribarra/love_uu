import { timingSafeEqual } from "node:crypto";
import { getDb } from "@/db";
import { archiveExpiredCapsules, purgeExpiredArchives } from "@/lib/closing";
import { cleanupOrphanPhotos } from "@/lib/photos";
import { runCycleReminders } from "@/lib/cycle";
import { runQuestionReminders } from "@/lib/reminders";
import { runPlanReminders } from "@/lib/couple-plans";
import { runDateReminders } from "@/lib/date-reminders";
import { purgeOldAvisoReads } from "@/lib/avisos";
import { cryptoEnabled } from "@/lib/crypto";
import { getStorage } from "@/lib/storage";
import { sendToUser } from "@/lib/push";

function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false; // sin secreto configurado, la ruta queda cerrada
  const got = Buffer.from(req.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  return got.length === want.length && timingSafeEqual(got, want);
}

/**
 * Tarea diaria: recordatorio de la pregunta del día, limpieza de fotos sin usar y archivo de espacios cerrados. Vercel Cron la llama con `Authorization: Bearer $CRON_SECRET`.
 * En el plan Hobby Vercel solo permite 1 llamada al día; con un servicio externo (por ejemplo
 * cron-job.org) se puede llamar cada 15 minutos para respetar la hora que elige cada persona.
 */
export async function GET(req: Request) {
  if (!authorized(req)) return new Response("No autorizado", { status: 401 });
  const db = await getDb();
  const result = await runQuestionReminders(db, (userId, payload) =>
    sendToUser(db, userId, payload),
  );
  // Mantenimiento diario: fotos sin usar (más de 24 h), cápsulas que cumplieron 30 días pasan a
  // archivo y los archivos de más de 2 años se borran.
  const storage = getStorage();
  const orphans = await cleanupOrphanPhotos(db, storage, new Date(Date.now() - 24 * 3_600_000));
  const archived = await archiveExpiredCapsules(db);
  const purged = await purgeExpiredArchives(db, storage);
  // Aviso neutro un día antes del inicio previsto (solo a quien activó el registro de ciclo).
  const cycle = cryptoEnabled()
    ? await runCycleReminders(db, (userId, payload) => sendToUser(db, userId, payload))
    : { checked: 0, sent: 0 };
  // Planes agendados: 1 día antes y 2 horas antes, a los dos. Para el de 2 horas el cron tiene
  // que correr cada 15 minutos (EventBridge en AWS); con una sola llamada al día puede no llegar.
  const plans = await runPlanReminders(db, (userId, payload) => sendToUser(db, userId, payload));
  // Nuestras fechas: 5 días y 1 día antes (solo entre las 9:00 y las 22:00 de Lima).
  const dates = await runDateReminders(db, (userId, payload) => sendToUser(db, userId, payload));
  const avisosLeidos = await purgeOldAvisoReads(db); // lo leído hace más de 30 días
  return Response.json({ ...result, orphans, archived, purged, cycle, plans, dates, avisosLeidos });
}
