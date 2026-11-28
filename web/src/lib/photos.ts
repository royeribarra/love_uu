import { and, count, eq, gt, inArray, isNull, lt, sql } from "drizzle-orm";
import type { Db } from "@/db/types";
import { couples, coupleMembers, photos, subscriptions } from "@/db/schema";
import type { Storage } from "@/lib/storage";

export const MAX_PHOTO_BYTES = 4 * 1024 * 1024; // límite de Vercel por petición: 4,5 MB
export const MIN_PHOTO_BYTES = 100;
export const MAX_PHOTOS_PER_MEMORY = 10;
/** Espacio gratis por pareja. Con el plan Hobby de Blob (1 GB en total) alcanza para ~10 parejas. */
export const FREE_QUOTA_BYTES = 100 * 1024 * 1024;
export const PLUS_QUOTA_BYTES = 50 * 1024 * 1024 * 1024;
/** Fotos que una persona puede subir en 10 minutos. */
export const UPLOADS_PER_10_MIN = 40;

export type ImageType = "image/jpeg" | "image/png" | "image/webp";

/** Tipo real según los primeros bytes. El tipo que dice el navegador no se usa nunca. */
export function sniffImage(b: Uint8Array): ImageType | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (
    b.length >= 8 &&
    b[0] === 0x89 &&
    b[1] === 0x50 &&
    b[2] === 0x4e &&
    b[3] === 0x47 &&
    b[4] === 0x0d &&
    b[5] === 0x0a &&
    b[6] === 0x1a &&
    b[7] === 0x0a
  ) {
    return "image/png";
  }
  if (
    b.length >= 12 &&
    String.fromCharCode(...b.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...b.slice(8, 12)) === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

/* ───────────── Espacio ───────────── */

export async function quotaBytes(db: Db, coupleId: string, now: Date = new Date()) {
  const [plus] = await db
    .select({ id: subscriptions.id })
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.coupleId, coupleId),
        eq(subscriptions.status, "active"),
        gt(subscriptions.currentPeriodEnd, now),
      ),
    )
    .limit(1);
  return plus ? PLUS_QUOTA_BYTES : FREE_QUOTA_BYTES;
}

export async function storageUsage(db: Db, coupleId: string) {
  const [row] = await db
    .select({ used: couples.storageUsedBytes })
    .from(couples)
    .where(eq(couples.id, coupleId))
    .limit(1);
  const used = row?.used ?? 0;
  const quota = await quotaBytes(db, coupleId);
  return { used, quota, percent: Math.min(100, Math.round((used / quota) * 100)) };
}

/** Reserva espacio de forma atómica: dos subidas a la vez no pueden pasarse del límite. */
async function reserveSpace(db: Db, coupleId: string, bytes: number, quota: number) {
  const res = await db
    .update(couples)
    .set({ storageUsedBytes: sql`${couples.storageUsedBytes} + ${bytes}` })
    .where(and(eq(couples.id, coupleId), sql`${couples.storageUsedBytes} + ${bytes} <= ${quota}`))
    .returning({ used: couples.storageUsedBytes });
  return res.length > 0;
}

async function releaseSpace(db: Db, coupleId: string, bytes: number) {
  await db
    .update(couples)
    .set({ storageUsedBytes: sql`greatest(0, ${couples.storageUsedBytes} - ${bytes})` })
    .where(eq(couples.id, coupleId));
}

/* ───────────── Subir ───────────── */

export type UploadResult =
  | { ok: true; id: string; sizeBytes: number }
  | { ok: false; reason: "size" | "type" | "rate" | "rejected" | "unavailable" | "full" };

export async function uploadPhoto(
  db: Db,
  storage: Storage,
  input: {
    coupleId: string;
    uploaderId: string;
    bytes: Uint8Array;
    /** Revisión de contenido; devuelve ok:false para rechazar. */
    moderate: (
      bytes: Uint8Array,
      type: ImageType,
    ) => Promise<{ ok: true } | { ok: false; reason: "rejected" | "unavailable" }>;
    now?: Date;
  },
): Promise<UploadResult> {
  const { coupleId, uploaderId, bytes } = input;
  if (bytes.length < MIN_PHOTO_BYTES || bytes.length > MAX_PHOTO_BYTES) {
    return { ok: false, reason: "size" };
  }
  const type = sniffImage(bytes);
  if (!type) return { ok: false, reason: "type" };

  const since = new Date((input.now ?? new Date()).getTime() - 10 * 60_000);
  const [recent] = await db
    .select({ n: count() })
    .from(photos)
    .where(and(eq(photos.uploaderId, uploaderId), gt(photos.createdAt, since)));
  if ((recent?.n ?? 0) >= UPLOADS_PER_10_MIN) return { ok: false, reason: "rate" };

  const verdict = await input.moderate(bytes, type);
  if (!verdict.ok) return verdict; // la foto no se guarda en ningún lado

  const quota = await quotaBytes(db, coupleId);
  if (!(await reserveSpace(db, coupleId, bytes.length, quota)))
    return { ok: false, reason: "full" };

  const id = crypto.randomUUID();
  const key = `${coupleId}/${id}`;
  try {
    await storage.put(key, bytes, type);
    await db.insert(photos).values({
      id,
      coupleId,
      uploaderId,
      storageKey: key,
      contentType: type,
      sizeBytes: bytes.length,
    });
  } catch (e) {
    await storage.del(key).catch(() => {});
    await releaseSpace(db, coupleId, bytes.length);
    throw e;
  }
  return { ok: true, id, sizeBytes: bytes.length };
}

/* ───────────── Leer ───────────── */

/** La foto solo existe para quien está en el espacio activo de esa pareja. */
export async function getPhotoForUser(db: Db, photoId: string, userId: string) {
  const [row] = await db
    .select({ photo: photos })
    .from(photos)
    .innerJoin(couples, eq(couples.id, photos.coupleId))
    .innerJoin(
      coupleMembers,
      and(eq(coupleMembers.coupleId, couples.id), eq(coupleMembers.userId, userId)),
    )
    .where(and(eq(photos.id, photoId), eq(couples.status, "active"), isNull(coupleMembers.leftAt)))
    .limit(1);
  return row?.photo ?? null;
}

/* ───────────── Borrar ───────────── */

export type PhotoRow = { id: string; coupleId: string; storageKey: string; sizeBytes: number };

const columns = {
  id: photos.id,
  coupleId: photos.coupleId,
  storageKey: photos.storageKey,
  sizeBytes: photos.sizeBytes,
};

/** Condición: ningún mensaje ni recuerdo usa esta foto. */
const unreferenced = sql`not exists (select 1 from messages m where m.photo_id = ${photos.id})
  and not exists (select 1 from memories mm where mm.photo_ids @> array[${photos.id}])`;

/** Borra las fotos que ya no usa ningún recuerdo ni mensaje, y libera su espacio. */
export async function deleteUnreferencedPhotos(
  db: Db,
  storage: Storage,
  coupleId: string,
  photoIds: string[],
): Promise<number> {
  if (photoIds.length === 0) return 0;
  const rows = await db
    .select(columns)
    .from(photos)
    .where(and(eq(photos.coupleId, coupleId), inArray(photos.id, photoIds), unreferenced));
  return removePhotos(db, storage, coupleId, rows);
}

/** Fotos subidas que nunca se usaron (por ejemplo, si cerraron la pantalla a medias). */
export async function cleanupOrphanPhotos(
  db: Db,
  storage: Storage,
  olderThan: Date,
): Promise<number> {
  const rows = await db
    .select(columns)
    .from(photos)
    .where(and(lt(photos.createdAt, olderThan), unreferenced));
  const byCouple = new Map<string, PhotoRow[]>();
  for (const r of rows) byCouple.set(r.coupleId, [...(byCouple.get(r.coupleId) ?? []), r]);
  let removed = 0;
  for (const [coupleId, list] of byCouple)
    removed += await removePhotos(db, storage, coupleId, list);
  return removed;
}

export async function removePhotos(db: Db, storage: Storage, coupleId: string, rows: PhotoRow[]) {
  let freed = 0;
  for (const r of rows) {
    await db.delete(photos).where(eq(photos.id, r.id));
    await storage.del(r.storageKey).catch(() => {});
    freed += r.sizeBytes;
  }
  if (freed) await releaseSpace(db, coupleId, freed);
  return rows.length;
}
