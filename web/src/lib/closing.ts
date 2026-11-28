import { and, count, eq, inArray, isNull, lte, sql } from "drizzle-orm";
import type { Db } from "@/db/types";
import {
  answers,
  breakupJourneys,
  buzzes,
  coupleItems,
  coupleMembers,
  coupleQuestions,
  couples,
  memories,
  messages,
  pets,
  photos,
  planAnswers,
  reconciliationProposals,
} from "@/db/schema";
import { archiveCapsuleIfExpired } from "@/lib/couple";
import { removePhotos } from "@/lib/photos";
import type { Storage } from "@/lib/storage";

export const CAPSULE_DAYS = 30;
export const MAX_FAREWELL = 300;
const DAY_MS = 86_400_000;

/* ───────────── Cerrar el espacio ───────────── */

export type CloseResult = { ok: true; partnerId: string | null } | { ok: false };

/**
 * Cierra el espacio: queda en una cápsula por 30 días y las dos personas entran a Modo yo.
 * No hace falta el permiso de la otra. Solo se puede cerrar un espacio activo del que eres parte.
 */
export async function closeSpace(
  db: Db,
  input: { coupleId: string; userId: string; farewell?: string; now?: Date },
): Promise<CloseResult> {
  const now = input.now ?? new Date();
  const farewell = (input.farewell ?? "").trim().slice(0, MAX_FAREWELL) || null;

  const [closed] = await db
    .update(couples)
    .set({
      status: "capsule",
      closedBy: input.userId,
      closedAt: now,
      farewellMessage: farewell,
      capsuleEndsAt: new Date(now.getTime() + CAPSULE_DAYS * DAY_MS),
    })
    .where(
      and(
        eq(couples.id, input.coupleId),
        eq(couples.status, "active"),
        sql`exists (select 1 from couple_members m
                    where m.couple_id = ${input.coupleId}::uuid
                      and m.user_id = ${input.userId}::uuid and m.left_at is null)`,
      ),
    )
    .returning({ id: couples.id });
  if (!closed) return { ok: false };

  const members = await db
    .select({ userId: coupleMembers.userId })
    .from(coupleMembers)
    .where(and(eq(coupleMembers.coupleId, input.coupleId), isNull(coupleMembers.leftAt)));

  for (const m of members) {
    const closer = m.userId === input.userId;
    await db
      .insert(breakupJourneys)
      .values({
        userId: m.userId,
        coupleId: input.coupleId,
        startedAt: now,
        noticeSeenAt: closer ? now : null, // quien cierra no necesita el aviso
      })
      .onConflictDoUpdate({
        target: breakupJourneys.userId,
        set: { coupleId: input.coupleId, startedAt: now, noticeSeenAt: closer ? now : null },
      });
  }
  await db
    .delete(reconciliationProposals)
    .where(eq(reconciliationProposals.coupleId, input.coupleId));
  return { ok: true, partnerId: members.find((m) => m.userId !== input.userId)?.userId ?? null };
}

/** Por si alguien quedó en una cápsula sin recorrido: se le crea, sin aviso pendiente. */
export async function ensureJourney(db: Db, userId: string, coupleId: string, startedAt: Date) {
  await db
    .insert(breakupJourneys)
    .values({ userId, coupleId, startedAt, noticeSeenAt: new Date() })
    .onConflictDoNothing();
}

export async function markNoticeSeen(db: Db, userId: string): Promise<void> {
  await db
    .update(breakupJourneys)
    .set({ noticeSeenAt: new Date() })
    .where(and(eq(breakupJourneys.userId, userId), isNull(breakupJourneys.noticeSeenAt)));
}

/* ───────────── Volver ───────────── */

export type ReturnResult =
  { ok: true; reopened: boolean } | { ok: false; reason: "not-capsule" | "expired" };

/**
 * Propone volver. Nadie ve la propuesta del otro: solo si las dos personas la hacen el espacio
 * se reabre, exactamente como estaba (recuerdos, mascota, racha).
 */
export async function proposeReturn(
  db: Db,
  input: { coupleId: string; userId: string; now?: Date },
): Promise<ReturnResult> {
  const now = input.now ?? new Date();
  const [c] = await db.select().from(couples).where(eq(couples.id, input.coupleId)).limit(1);
  if (!c || c.status !== "capsule") return { ok: false, reason: "not-capsule" };
  if (!c.capsuleEndsAt || c.capsuleEndsAt <= now) return { ok: false, reason: "expired" };

  const [member] = await db
    .select({ id: coupleMembers.userId })
    .from(coupleMembers)
    .where(
      and(
        eq(coupleMembers.coupleId, input.coupleId),
        eq(coupleMembers.userId, input.userId),
        isNull(coupleMembers.leftAt),
      ),
    )
    .limit(1);
  if (!member) return { ok: false, reason: "not-capsule" };

  await db
    .insert(reconciliationProposals)
    .values({ coupleId: input.coupleId, userId: input.userId })
    .onConflictDoNothing();

  const [{ n }] = await db
    .select({ n: count() })
    .from(reconciliationProposals)
    .where(eq(reconciliationProposals.coupleId, input.coupleId));
  if (n < 2) return { ok: true, reopened: false };

  // Las dos quieren volver. Solo una llamada gana la reapertura.
  const [reopened] = await db
    .update(couples)
    .set({
      status: "active",
      closedBy: null,
      closedAt: null,
      farewellMessage: null,
      capsuleEndsAt: null,
    })
    .where(and(eq(couples.id, input.coupleId), eq(couples.status, "capsule")))
    .returning({ id: couples.id });
  if (reopened) {
    const members = await db
      .select({ userId: coupleMembers.userId })
      .from(coupleMembers)
      .where(and(eq(coupleMembers.coupleId, input.coupleId), isNull(coupleMembers.leftAt)));
    await db.delete(breakupJourneys).where(
      and(
        eq(breakupJourneys.coupleId, input.coupleId),
        inArray(
          breakupJourneys.userId,
          members.map((m) => m.userId),
        ),
      ),
    ); // el diario y los check-ins de cada quien se conservan
    await db
      .delete(reconciliationProposals)
      .where(eq(reconciliationProposals.coupleId, input.coupleId));
  }
  return { ok: true, reopened: true };
}

export async function withdrawReturn(db: Db, input: { coupleId: string; userId: string }) {
  await db
    .delete(reconciliationProposals)
    .where(
      and(
        eq(reconciliationProposals.coupleId, input.coupleId),
        eq(reconciliationProposals.userId, input.userId),
      ),
    );
}

export async function hasProposed(db: Db, coupleId: string, userId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: reconciliationProposals.userId })
    .from(reconciliationProposals)
    .where(
      and(
        eq(reconciliationProposals.coupleId, coupleId),
        eq(reconciliationProposals.userId, userId),
      ),
    )
    .limit(1);
  return !!row;
}

/* ───────────── Qué hay en la cápsula ───────────── */

export async function capsuleCounts(db: Db, coupleId: string) {
  const [p] = await db.select({ n: count() }).from(photos).where(eq(photos.coupleId, coupleId));
  const [a] = await db
    .select({ n: count() })
    .from(answers)
    .innerJoin(coupleQuestions, eq(coupleQuestions.id, answers.coupleQuestionId))
    .where(eq(coupleQuestions.coupleId, coupleId));
  return { photos: p?.n ?? 0, answers: a?.n ?? 0 };
}

/* ───────────── Borrar lo que subí ───────────── */

/**
 * Borra para siempre lo que esta persona subió al espacio: sus fotos (también las que mandó por
 * el chat o están en recuerdos de la otra persona) y los recuerdos que creó. No toca lo que
 * escribió ni lo que subió la otra persona.
 */
export async function deleteMyUploads(
  db: Db,
  storage: Storage,
  input: { coupleId: string; userId: string },
): Promise<{ photos: number; memories: number }> {
  const mine = await db
    .select({
      id: photos.id,
      coupleId: photos.coupleId,
      storageKey: photos.storageKey,
      sizeBytes: photos.sizeBytes,
    })
    .from(photos)
    .where(and(eq(photos.coupleId, input.coupleId), eq(photos.uploaderId, input.userId)));

  const ownMemories = await db
    .delete(memories)
    .where(
      and(
        eq(memories.coupleId, input.coupleId),
        eq(memories.authorId, input.userId),
        eq(memories.kind, "photo"),
      ),
    )
    .returning({ id: memories.id });

  if (mine.length) {
    const ids = mine.map((p) => p.id);
    // Quita esas fotos de los recuerdos que sigan existiendo y borra los que se queden vacíos.
    for (const id of ids) {
      await db
        .update(memories)
        .set({ photoIds: sql`array_remove(${memories.photoIds}, ${id}::uuid)` })
        .where(
          and(
            eq(memories.coupleId, input.coupleId),
            sql`${memories.photoIds} @> array[${id}::uuid]`,
          ),
        );
    }
    await db
      .delete(memories)
      .where(
        and(
          eq(memories.coupleId, input.coupleId),
          eq(memories.kind, "photo"),
          sql`cardinality(${memories.photoIds}) = 0`,
        ),
      );
    await db.delete(messages).where(inArray(messages.photoId, ids));
    await removePhotos(db, storage, input.coupleId, mine);
  }
  return { photos: mine.length, memories: ownMemories.length };
}

/* ───────────── Mantenimiento diario ───────────── */

export async function archiveExpiredCapsules(db: Db, now: Date = new Date()): Promise<number> {
  const due = await db
    .select({ id: couples.id })
    .from(couples)
    .where(and(eq(couples.status, "capsule"), lte(couples.capsuleEndsAt, now)));
  let n = 0;
  for (const c of due) if (await archiveCapsuleIfExpired(db, c.id, now)) n++;
  return n;
}

/**
 * Borra el contenido de una pareja (fotos con sus archivos, recuerdos, chat, respuestas…).
 * Se conservan los pagos y los créditos porque son registros contables.
 */
export async function purgeCoupleContent(db: Db, storage: Storage, coupleId: string) {
  const files = await db
    .select({
      id: photos.id,
      coupleId: photos.coupleId,
      storageKey: photos.storageKey,
      sizeBytes: photos.sizeBytes,
    })
    .from(photos)
    .where(eq(photos.coupleId, coupleId));
  await db.delete(messages).where(eq(messages.coupleId, coupleId));
  await db.delete(memories).where(eq(memories.coupleId, coupleId));
  await removePhotos(db, storage, coupleId, files);
  await db.delete(buzzes).where(eq(buzzes.coupleId, coupleId));
  await db.delete(coupleQuestions).where(eq(coupleQuestions.coupleId, coupleId)); // respuestas en cascada
  await db.delete(planAnswers).where(eq(planAnswers.coupleId, coupleId));
  await db.delete(coupleItems).where(eq(coupleItems.coupleId, coupleId));
  await db.delete(pets).where(eq(pets.coupleId, coupleId));
  await db.delete(reconciliationProposals).where(eq(reconciliationProposals.coupleId, coupleId));
  await db
    .update(couples)
    .set({ farewellMessage: null, storageUsedBytes: 0 })
    .where(eq(couples.id, coupleId));
}

/** Espacios archivados hace más de 2 años: se borra su contenido y quedan como "borrados". */
export async function purgeExpiredArchives(
  db: Db,
  storage: Storage,
  now: Date = new Date(),
): Promise<number> {
  const due = await db
    .select({ id: couples.id })
    .from(couples)
    .where(and(eq(couples.status, "archived"), lte(couples.archiveEndsAt, now)));
  for (const c of due) {
    await purgeCoupleContent(db, storage, c.id);
    await db.update(couples).set({ status: "deleted" }).where(eq(couples.id, c.id));
  }
  return due.length;
}
