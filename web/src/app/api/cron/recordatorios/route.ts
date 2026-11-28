import { timingSafeEqual } from "node:crypto";
import { getDb } from "@/db";
import { cleanupOrphanPhotos } from "@/lib/photos";
import { runQuestionReminders } from "@/lib/reminders";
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
 * Tarea diaria: recordatorio de la pregunta del día y limpieza de fotos sin usar. Vercel Cron la llama con `Authorization: Bearer $CRON_SECRET`.
 * En el plan Hobby Vercel solo permite 1 llamada al día; con un servicio externo (por ejemplo
 * cron-job.org) se puede llamar cada 15 minutos para respetar la hora que elige cada persona.
 */
export async function GET(req: Request) {
  if (!authorized(req)) return new Response("No autorizado", { status: 401 });
  const db = await getDb();
  const result = await runQuestionReminders(db, (userId, payload) =>
    sendToUser(db, userId, payload),
  );
  // Mantenimiento diario: borra fotos que se subieron pero nunca se usaron (más de 24 h).
  const orphans = await cleanupOrphanPhotos(
    db,
    getStorage(),
    new Date(Date.now() - 24 * 3_600_000),
  );
  return Response.json({ ...result, orphans });
}
