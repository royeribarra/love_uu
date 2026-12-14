import { and, eq, isNull, sql } from "drizzle-orm";
import type { Db } from "@/db/types";
import { users } from "@/db/schema";
import { sniffImage, type ImageType } from "@/lib/photos";
import type { Storage } from "@/lib/storage";

/**
 * Foto de perfil: una por persona, privada. La ven la persona y su pareja (mismo espacio, sin
 * cerrar). Pasa por la misma revisión de contenido que las fotos de recuerdos y no cuenta en el
 * espacio de la pareja. La app la manda ya reducida a 256 px.
 */
export const MAX_AVATAR_BYTES = 300 * 1024;
export const MIN_AVATAR_BYTES = 100;
/** Entre un cambio y otro: evita que se use para subir fotos sin parar. */
export const AVATAR_COOLDOWN_MS = 5_000;

export type AvatarResult =
  | { ok: true; version: string }
  | { ok: false; reason: "size" | "type" | "rate" | "rejected" | "unavailable" };

export async function uploadAvatar(
  db: Db,
  storage: Storage,
  input: {
    userId: string;
    bytes: Uint8Array;
    moderate: (
      bytes: Uint8Array,
      type: ImageType,
    ) => Promise<{ ok: true } | { ok: false; reason: "rejected" | "unavailable" }>;
    now?: Date;
  },
): Promise<AvatarResult> {
  const { userId, bytes } = input;
  const now = input.now ?? new Date();
  if (bytes.length < MIN_AVATAR_BYTES || bytes.length > MAX_AVATAR_BYTES) {
    return { ok: false, reason: "size" };
  }
  const type = sniffImage(bytes);
  if (!type) return { ok: false, reason: "type" };
  const [me] = await db
    .select({ key: users.avatarKey, at: users.avatarUpdatedAt })
    .from(users)
    .where(eq(users.id, userId));
  if (!me) return { ok: false, reason: "type" };
  if (me.at && now.getTime() - me.at.getTime() < AVATAR_COOLDOWN_MS) {
    return { ok: false, reason: "rate" };
  }
  const verdict = await input.moderate(bytes, type);
  if (!verdict.ok) return verdict; // rechazada: no se guarda en ningún lado
  const key = `${userId}/${crypto.randomUUID()}`;
  await storage.put(key, bytes, type);
  try {
    await db
      .update(users)
      .set({ avatarKey: key, avatarType: type, avatarUpdatedAt: now })
      .where(eq(users.id, userId));
  } catch (e) {
    await storage.del(key).catch(() => {});
    throw e;
  }
  if (me.key) await storage.del(me.key).catch(() => {}); // la anterior ya no se usa
  return { ok: true, version: String(now.getTime()) };
}

export async function removeAvatar(db: Db, storage: Storage, userId: string): Promise<void> {
  const [me] = await db.select({ key: users.avatarKey }).from(users).where(eq(users.id, userId));
  await db
    .update(users)
    .set({ avatarKey: null, avatarType: null, avatarUpdatedAt: null })
    .where(eq(users.id, userId));
  if (me?.key) await storage.del(me.key).catch(() => {});
}

/** Versión para la URL (cambia con cada foto nueva), o null si no tiene foto. */
export function avatarVersion(u: { avatarKey: string | null; avatarUpdatedAt: Date | null }) {
  return u.avatarKey && u.avatarUpdatedAt ? String(u.avatarUpdatedAt.getTime()) : null;
}

/**
 * La foto de `ownerId` para quien la pide: la propia, o la de su pareja si están juntos en un
 * espacio sin cerrar. Para todo lo demás, null.
 */
export async function getAvatarForViewer(db: Db, viewerId: string, ownerId: string) {
  if (viewerId !== ownerId) {
    const res = (await db.execute(sql`
      select 1 from couple_members a
      join couple_members b on b.couple_id = a.couple_id and b.user_id = ${ownerId}::uuid
        and b.left_at is null
      join couples c on c.id = a.couple_id and c.status in ('pending', 'active')
      where a.user_id = ${viewerId}::uuid and a.left_at is null
      limit 1`)) as unknown as { rows: unknown[] };
    if (!res.rows.length) return null;
  }
  const [u] = await db
    .select({ key: users.avatarKey, type: users.avatarType, at: users.avatarUpdatedAt })
    .from(users)
    .where(and(eq(users.id, ownerId), isNull(users.deletedAt)));
  return u?.key && u.type ? { key: u.key, type: u.type, at: u.at } : null;
}
