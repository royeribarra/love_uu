import "server-only";
import { sendNotification, setVapidDetails } from "web-push";
import { and, eq, inArray, ne, sql } from "drizzle-orm";
import type { Db } from "@/db/types";
import { coupleMembers, pushSubscriptions, userSettings, users } from "@/db/schema";
import { adminEmails } from "@/lib/admin";
import { inQuietHours } from "@/lib/dates";

export const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";
const privateKey = process.env.VAPID_PRIVATE_KEY ?? "";
const contact = process.env.VAPID_CONTACT ?? "mailto:hola@loveuu.app";

export const pushEnabled = Boolean(vapidPublicKey && privateKey);
let configured = false;
function configure() {
  if (!pushEnabled) return false;
  if (!configured) {
    setVapidDetails(contact, vapidPublicKey, privateKey);
    configured = true;
  }
  return true;
}

type Sender = (
  sub: { endpoint: string; keys: { p256dh: string; auth: string } },
  data: string,
) => Promise<unknown>;

/** `send` y `now` existen para poder probar sin red ni reloj real. */
type SendOptions = { send?: Sender; now?: Date };

export type PushSub = {
  endpoint: string;
  keys: { p256dh: string; auth: string };
  userAgent?: string | null;
};

export async function saveSubscription(db: Db, userId: string, sub: PushSub): Promise<void> {
  await db
    .insert(pushSubscriptions)
    .values({
      userId,
      endpoint: sub.endpoint,
      p256dh: sub.keys.p256dh,
      auth: sub.keys.auth,
      userAgent: sub.userAgent ?? null,
    })
    // Si el navegador reasigna el endpoint a otra persona, actualizamos el dueño.
    .onConflictDoUpdate({
      target: pushSubscriptions.endpoint,
      set: { userId, p256dh: sub.keys.p256dh, auth: sub.keys.auth },
    });
}

export async function removeSubscription(db: Db, userId: string, endpoint: string): Promise<void> {
  await db
    .delete(pushSubscriptions)
    .where(and(eq(pushSubscriptions.userId, userId), eq(pushSubscriptions.endpoint, endpoint)));
}

export type PushPayload = {
  title: string;
  body: string;
  url?: string;
  tag?: string;
  vibrate?: number[];
  skipIfVisible?: boolean;
  /** Respeta el horario No molestar de quien recibe (para avisos que no son zumbidos). */
  quiet?: boolean;
};

/** Envía a todos los dispositivos de un usuario y borra los que ya no existen (410/404). */
export async function sendToUser(
  db: Db,
  userId: string,
  payload: PushPayload,
  opts: SendOptions = {},
): Promise<number> {
  if (!opts.send && !configure()) return 0;
  const deliver: Sender = opts.send ?? ((sub, data) => sendNotification(sub, data));
  if (payload.quiet) {
    const [st] = await db
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, userId))
      .limit(1);
    if (st && inQuietHours(opts.now ?? new Date(), st.timezone, st.dndStart, st.dndEnd)) return 0;
  }
  const subs = await db
    .select()
    .from(pushSubscriptions)
    .where(eq(pushSubscriptions.userId, userId));
  if (subs.length === 0) return 0;

  const { quiet: _quiet, ...visible } = payload; // `quiet` es solo para el servidor
  void _quiet;
  const data = JSON.stringify(visible);
  const dead: string[] = [];
  let sent = 0;
  await Promise.all(
    subs.map(async (s) => {
      try {
        await deliver({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, data);
        sent++;
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) dead.push(s.endpoint);
      }
    }),
  );
  if (dead.length) {
    await db.delete(pushSubscriptions).where(inArray(pushSubscriptions.endpoint, dead));
  }
  return sent;
}

/** Envía a la pareja de `userId` (el otro miembro del espacio activo). */
export async function sendToPartner(
  db: Db,
  coupleId: string,
  userId: string,
  payload: PushPayload,
  opts: SendOptions = {},
): Promise<number> {
  const [partner] = await db
    .select({ id: coupleMembers.userId })
    .from(coupleMembers)
    .where(and(eq(coupleMembers.coupleId, coupleId), ne(coupleMembers.userId, userId)))
    .limit(1);
  if (!partner) return 0;
  return sendToUser(db, partner.id, payload, opts);
}

/** Avisa a quienes administran la app (los de ADMIN_EMAILS). */
export async function sendToAdmins(db: Db, payload: PushPayload, opts: SendOptions = {}) {
  const emails = adminEmails();
  if (emails.length === 0) return 0;
  const admins = await db
    .select({ id: users.id })
    .from(users)
    .where(inArray(sql`lower(${users.email})`, emails));
  let sent = 0;
  for (const a of admins) sent += await sendToUser(db, a.id, payload, opts);
  return sent;
}
