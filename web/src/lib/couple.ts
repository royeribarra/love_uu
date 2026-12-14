import { and, eq, isNull, lte, ne, sql } from "drizzle-orm";
import type { Db } from "@/db/types";
import { TERMS_VERSION } from "@/lib/constants";
import {
  breakupJourneys,
  coupleMembers,
  couples,
  pets,
  reconciliationProposals,
  userSettings,
  users,
} from "@/db/schema";

export const INVITE_TTL_MS = 24 * 60 * 60 * 1000;
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // sin 0/O/1/I/L

/* ───────────── Códigos de invitación ───────────── */

export function newInviteCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

/** "k7p·2qx" -> "K7P2QX" */
export function normalizeCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/** "K7P2QX" -> "K7P·2QX" */
export function formatCode(code: string): string {
  return `${code.slice(0, 3)}·${code.slice(3)}`;
}

function isUniqueViolation(e: unknown): boolean {
  const err = e as { code?: string; cause?: { code?: string } };
  return err?.code === "23505" || err?.cause?.code === "23505";
}

/* ───────────── Usuario ───────────── */

export async function upsertGoogleUser(
  db: Db,
  input: { googleId: string; email: string | null; name: string },
): Promise<string> {
  const [row] = await db
    .insert(users)
    // Entrar con la cuenta implica aceptar los Términos y la Política: se guarda cuándo y cuál versión.
    .values({ ...input, termsAcceptedAt: new Date(), termsVersion: TERMS_VERSION })
    .onConflictDoUpdate({ target: users.googleId, set: { email: input.email } })
    .returning({ id: users.id });
  await db.insert(userSettings).values({ userId: row.id }).onConflictDoNothing();
  return row.id;
}

export async function updateProfile(
  db: Db,
  userId: string,
  data: { name: string; birthDate: string; sex?: "mujer" | "hombre" | "nd" },
): Promise<void> {
  await db.update(users).set(data).where(eq(users.id, userId));
}

/* ───────────── Cápsula y archivo ───────────── */

/** Años que se guarda un espacio archivado antes de borrar su contenido. */
export const ARCHIVE_YEARS = 2;

/**
 * Pasa a "archivado" una cápsula cuyo plazo de 30 días ya venció, y libera a las dos personas
 * para que puedan empezar un espacio nuevo. Se puede llamar muchas veces sin efecto extra.
 */
export async function archiveCapsuleIfExpired(
  db: Db,
  coupleId: string,
  now: Date = new Date(),
): Promise<boolean> {
  const done = await db
    .update(couples)
    .set({
      status: "archived",
      archiveEndsAt: sql`${couples.capsuleEndsAt} + make_interval(years => ${ARCHIVE_YEARS})`,
    })
    .where(
      and(eq(couples.id, coupleId), eq(couples.status, "capsule"), lte(couples.capsuleEndsAt, now)),
    )
    .returning({ id: couples.id });
  if (done.length === 0) return false;
  await db
    .update(coupleMembers)
    .set({ leftAt: now })
    .where(and(eq(coupleMembers.coupleId, coupleId), isNull(coupleMembers.leftAt)));
  await db.delete(reconciliationProposals).where(eq(reconciliationProposals.coupleId, coupleId));
  return true;
}

/* ───────────── Estado del flujo ───────────── */

export type FlowState = {
  user: typeof users.$inferSelect;
  couple: typeof couples.$inferSelect | null;
  myRulesAcceptedAt: Date | null;
  partner: { id: string; name: string; rulesAcceptedAt: Date | null } | null;
  pet: typeof pets.$inferSelect | null;
  /** Recorrido de Modo yo de esta persona en el espacio actual (si lo cerraron). */
  journey: { startedAt: Date; noticeSeenAt: Date | null; coupleId: string } | null;
};

export async function getFlowState(db: Db, userId: string): Promise<FlowState | null> {
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user || user.deletedAt || user.disabledAt) return null; // borrada o desactivada

  const [mine] = await db
    .select({ couple: couples, rulesAcceptedAt: coupleMembers.rulesAcceptedAt })
    .from(coupleMembers)
    .innerJoin(couples, eq(couples.id, coupleMembers.coupleId))
    .where(and(eq(coupleMembers.userId, userId), isNull(coupleMembers.leftAt)))
    .limit(1);

  if (!mine) {
    return { user, couple: null, myRulesAcceptedAt: null, partner: null, pet: null, journey: null };
  }

  // Si la cápsula ya venció, se archiva ahora y esta persona queda sin espacio.
  if (mine.couple.status === "capsule" && mine.couple.capsuleEndsAt) {
    if (mine.couple.capsuleEndsAt.getTime() <= Date.now()) {
      if (await archiveCapsuleIfExpired(db, mine.couple.id)) {
        return {
          user,
          couple: null,
          myRulesAcceptedAt: null,
          partner: null,
          pet: null,
          journey: null,
        };
      }
    }
  }

  const [partner] = await db
    .select({ id: users.id, name: users.name, rulesAcceptedAt: coupleMembers.rulesAcceptedAt })
    .from(coupleMembers)
    .innerJoin(users, eq(users.id, coupleMembers.userId))
    .where(
      and(
        eq(coupleMembers.coupleId, mine.couple.id),
        ne(coupleMembers.userId, userId),
        isNull(coupleMembers.leftAt),
      ),
    )
    .limit(1);

  const [pet] = await db.select().from(pets).where(eq(pets.coupleId, mine.couple.id)).limit(1);
  const [journeyRow] = await db
    .select({
      startedAt: breakupJourneys.startedAt,
      noticeSeenAt: breakupJourneys.noticeSeenAt,
      coupleId: breakupJourneys.coupleId,
    })
    .from(breakupJourneys)
    .where(and(eq(breakupJourneys.userId, userId), eq(breakupJourneys.coupleId, mine.couple.id)))
    .limit(1);
  // El `[x]` de un select no incluye `undefined` en el tipo; lo declaramos para que se compruebe.
  const journey: { startedAt: Date; noticeSeenAt: Date | null; coupleId: string } | undefined =
    journeyRow;

  return {
    user,
    couple: mine.couple,
    myRulesAcceptedAt: mine.rulesAcceptedAt,
    partner: partner ?? null,
    pet: pet ?? null,
    journey: journey ?? null,
  };
}

/** Pantalla que le toca a la persona según cuánto ha avanzado. */
export function nextPath(s: FlowState): string {
  if (!s.user.birthDate) return "/perfil";
  if (!s.couple) return "/perfil";
  // Quien ya aceptó las reglas no se queda esperando: elige la mascota y entra a la app.
  // Lo que es de a dos (pregunta, chat, recuerdos...) se abre cuando llega su pareja.
  if (s.couple.status === "pending") {
    if (!s.myRulesAcceptedAt) return "/vinculacion";
    return s.pet ? "/inicio" : "/mascota";
  }
  if (s.couple.status === "active") return s.pet ? "/inicio" : "/mascota";
  // Espacio cerrado: quien no cerró primero ve un aviso cuidadoso y luego entra a Modo yo.
  if (s.couple.status === "capsule") {
    return s.journey && !s.journey.noticeSeenAt ? "/aviso-cierre" : "/modo-yo";
  }
  return "/perfil"; // archivado o borrado: puede empezar de nuevo
}

/* ───────────── Crear y unirse ───────────── */

export async function createCouple(db: Db, userId: string, startedOn: string): Promise<string> {
  for (let attempt = 0; attempt < 5; attempt++) {
    let coupleId: string;
    try {
      const [row] = await db
        .insert(couples)
        .values({
          inviteCode: newInviteCode(),
          inviteExpiresAt: new Date(Date.now() + INVITE_TTL_MS),
          startedOn,
          createdBy: userId,
        })
        .returning({ id: couples.id });
      coupleId = row.id;
    } catch (e) {
      if (isUniqueViolation(e)) continue; // código repetido, probamos otro
      throw e;
    }
    try {
      await db.insert(coupleMembers).values({ coupleId, userId });
    } catch (e) {
      await db.delete(couples).where(eq(couples.id, coupleId)); // no dejar espacios huérfanos
      throw e;
    }
    return coupleId;
  }
  throw new Error("No se pudo generar un código de invitación");
}

export type JoinResult =
  { ok: true; coupleId: string } | { ok: false; reason: "invalid" | "expired" | "busy" | "full" };

export async function joinCouple(db: Db, userId: string, rawCode: string): Promise<JoinResult> {
  const code = normalizeCode(rawCode);
  const [couple] = await db.select().from(couples).where(eq(couples.inviteCode, code)).limit(1);
  if (!couple) return { ok: false, reason: "invalid" };

  const [existing] = await db
    .select()
    .from(coupleMembers)
    .where(and(eq(coupleMembers.userId, userId), isNull(coupleMembers.leftAt)))
    .limit(1);
  if (existing?.coupleId === couple.id) return { ok: true, coupleId: couple.id };
  if (couple.status !== "pending") return { ok: false, reason: "invalid" };
  if (couple.inviteExpiresAt.getTime() < Date.now()) return { ok: false, reason: "expired" };
  if (existing) {
    // Quien creó su propio espacio y sigue sola o solo puede usar el código de su pareja:
    // su espacio vacío se borra. Con otra persona dentro, o ya activo, no se toca.
    if (!(await isEmptyPendingSpace(db, existing.coupleId))) return { ok: false, reason: "busy" };
    await db.delete(couples).where(eq(couples.id, existing.coupleId));
  }
  // Un solo INSERT ... SELECT: el límite de 2 personas se comprueba de forma atómica.
  try {
    const res = (await db.execute(sql`
      insert into couple_members (couple_id, user_id, rules_accepted_at)
      select ${couple.id}::uuid, ${userId}::uuid, now()
      where (select count(*) from couple_members
             where couple_id = ${couple.id}::uuid and left_at is null) < 2
      returning user_id`)) as unknown as { rows: unknown[] };
    if (res.rows.length === 0) return { ok: false, reason: "full" };
  } catch (e) {
    if (isUniqueViolation(e)) return { ok: false, reason: "busy" };
    throw e;
  }

  await activateIfReady(db, couple.id);
  return { ok: true, coupleId: couple.id };
}

/** Espacio pendiente con una sola persona dentro (se puede descartar para unirse a otro). */
export async function isEmptyPendingSpace(db: Db, coupleId: string): Promise<boolean> {
  const [row] = await db
    .select({ status: couples.status, n: sql<number>`count(${coupleMembers.userId})::int` })
    .from(couples)
    .leftJoin(
      coupleMembers,
      and(eq(coupleMembers.coupleId, couples.id), isNull(coupleMembers.leftAt)),
    )
    .where(eq(couples.id, coupleId))
    .groupBy(couples.id);
  return !!row && row.status === "pending" && row.n <= 1;
}

export async function acceptRules(db: Db, userId: string, coupleId: string): Promise<void> {
  await db
    .update(coupleMembers)
    .set({ rulesAcceptedAt: sql`coalesce(${coupleMembers.rulesAcceptedAt}, now())` })
    .where(
      and(
        eq(coupleMembers.coupleId, coupleId),
        eq(coupleMembers.userId, userId),
        isNull(coupleMembers.leftAt),
      ),
    );
  await activateIfReady(db, coupleId);
}

/** El espacio se abre cuando hay 2 personas y las dos aceptaron las reglas. */
export async function activateIfReady(db: Db, coupleId: string): Promise<void> {
  await db.execute(sql`
    update couples set status = 'active'
    where id = ${coupleId}::uuid and status = 'pending'
      and (select count(*) from couple_members
           where couple_id = ${coupleId}::uuid and left_at is null) = 2
      and (select count(*) from couple_members
           where couple_id = ${coupleId}::uuid and left_at is null
             and rules_accepted_at is not null) = 2`);
}

export async function renewInvite(db: Db, coupleId: string): Promise<void> {
  await db
    .update(couples)
    .set({ inviteExpiresAt: new Date(Date.now() + INVITE_TTL_MS) })
    .where(and(eq(couples.id, coupleId), eq(couples.status, "pending")));
}

export async function updateStartedOn(db: Db, coupleId: string, startedOn: string): Promise<void> {
  await db.update(couples).set({ startedOn }).where(eq(couples.id, coupleId));
}

export async function createPet(
  db: Db,
  coupleId: string,
  species: "dog" | "cat",
  name: string,
): Promise<void> {
  await db.insert(pets).values({ coupleId, species, name }).onConflictDoNothing();
}

/** Datos públicos de una invitación (para la pantalla "Luis te invitó"). */
export async function getInvitePreview(db: Db, rawCode: string) {
  const code = normalizeCode(rawCode);
  const [row] = await db
    .select({
      coupleId: couples.id,
      status: couples.status,
      expiresAt: couples.inviteExpiresAt,
      inviterName: users.name,
    })
    .from(couples)
    .innerJoin(users, eq(users.id, couples.createdBy))
    .where(eq(couples.inviteCode, code))
    .limit(1);
  if (!row || row.status !== "pending") return null;
  return { ...row, expired: row.expiresAt.getTime() < Date.now() };
}
