import { and, arrayContains, desc, eq, inArray } from "drizzle-orm";
import type { Db } from "@/db/types";
import { memories, messages, photos, users } from "@/db/schema";
import { anniversaries, monthsLabel, todayLima } from "@/lib/dates";
import { MAX_PHOTOS_PER_MEMORY, deleteUnreferencedPhotos } from "@/lib/photos";
import type { Storage } from "@/lib/storage";

export const MAX_TITLE = 80;
export const MAX_NOTE = 500;

export type CreateMemoryResult =
  { ok: true; id: string } | { ok: false; reason: "title" | "date" | "photos" | "note" };

const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

/**
 * Crea un recuerdo con fotos ya subidas. Cada foto debe ser de esta pareja, subida por quien
 * crea el recuerdo, y no estar usada todavía (salvo `allowAttached`, para guardar fotos del chat).
 */
export async function createMemory(
  db: Db,
  input: {
    coupleId: string;
    authorId: string;
    title: string;
    note?: string;
    occurredOn: string;
    photoIds: string[];
    today?: string;
    allowAttached?: boolean;
  },
): Promise<CreateMemoryResult> {
  const title = input.title.trim();
  const note = (input.note ?? "").trim();
  const today = input.today ?? todayLima();
  const ids = [...new Set(input.photoIds)];

  if (!title || title.length > MAX_TITLE) return { ok: false, reason: "title" };
  if (note.length > MAX_NOTE) return { ok: false, reason: "note" };
  if (!isDay(input.occurredOn) || input.occurredOn > today) return { ok: false, reason: "date" };
  if (ids.length === 0 || ids.length > MAX_PHOTOS_PER_MEMORY)
    return { ok: false, reason: "photos" };

  const found = await db
    .select({ id: photos.id, uploaderId: photos.uploaderId })
    .from(photos)
    .where(and(eq(photos.coupleId, input.coupleId), inArray(photos.id, ids)));
  if (found.length !== ids.length) return { ok: false, reason: "photos" };
  if (!input.allowAttached) {
    if (found.some((p) => p.uploaderId !== input.authorId)) return { ok: false, reason: "photos" };
    // Una foto solo puede estar en un recuerdo y no haberse mandado ya por el chat.
    for (const id of ids) {
      const [used] = await db
        .select({ id: memories.id })
        .from(memories)
        .where(arrayContains(memories.photoIds, [id]))
        .limit(1);
      const [sent] = await db
        .select({ id: messages.id })
        .from(messages)
        .where(eq(messages.photoId, id))
        .limit(1);
      if (used || sent) return { ok: false, reason: "photos" };
    }
  }

  const [row] = await db
    .insert(memories)
    .values({
      coupleId: input.coupleId,
      authorId: input.authorId,
      kind: "photo",
      title,
      note: note || null,
      photoIds: ids,
      occurredOn: input.occurredOn,
    })
    .returning({ id: memories.id });
  return { ok: true, id: row.id };
}

/** Hito automático (racha, nivel). La clave evita repetirlo. */
export async function addMilestone(
  db: Db,
  input: { coupleId: string; key: string; title: string; day: string },
): Promise<void> {
  await db
    .insert(memories)
    .values({
      coupleId: input.coupleId,
      kind: "milestone",
      title: input.title,
      milestoneKey: input.key,
      occurredOn: input.day,
    })
    .onConflictDoNothing();
}

export type TimelineItem =
  | { type: "memory"; id: string; day: string; title: string; photoIds: string[]; byMe: boolean }
  | { type: "milestone"; id: string; day: string; title: string; auto: true };

/** Recuerdos de la pareja, del más nuevo al más viejo, con los mesiversarios intercalados. */
export async function listTimeline(
  db: Db,
  input: { coupleId: string; userId: string; startedOn: string | null; today: string },
): Promise<TimelineItem[]> {
  const rows = await db
    .select()
    .from(memories)
    .where(eq(memories.coupleId, input.coupleId))
    .orderBy(desc(memories.occurredOn), desc(memories.createdAt))
    .limit(200);

  const items: TimelineItem[] = rows.map((m) =>
    m.kind === "milestone"
      ? { type: "milestone", id: m.id, day: m.occurredOn, title: m.title, auto: true }
      : {
          type: "memory",
          id: m.id,
          day: m.occurredOn,
          title: m.title,
          photoIds: m.photoIds,
          byMe: m.authorId === input.userId,
        },
  );
  if (input.startedOn) {
    for (const a of anniversaries(input.startedOn, input.today)) {
      items.push({
        type: "milestone",
        id: `mes-${a.months}`,
        day: a.date,
        title: `Cumplieron ${monthsLabel(a.months)}`,
        auto: true,
      });
    }
  }
  return items.sort((a, b) => b.day.localeCompare(a.day));
}

export async function getMemory(db: Db, coupleId: string, id: string) {
  const [row] = await db
    .select({
      id: memories.id,
      title: memories.title,
      note: memories.note,
      occurredOn: memories.occurredOn,
      photoIds: memories.photoIds,
      authorId: memories.authorId,
      authorName: users.name,
      kind: memories.kind,
    })
    .from(memories)
    .leftJoin(users, eq(users.id, memories.authorId))
    .where(and(eq(memories.coupleId, coupleId), eq(memories.id, id)))
    .limit(1);
  return row ?? null;
}

/** Solo quien lo subió puede borrarlo. Las fotos que nadie más usa se eliminan del almacén. */
export async function deleteMemory(
  db: Db,
  storage: Storage,
  input: { coupleId: string; userId: string; id: string },
): Promise<boolean> {
  const m = await getMemory(db, input.coupleId, input.id);
  if (!m || m.kind !== "photo" || m.authorId !== input.userId) return false;
  await db.delete(memories).where(eq(memories.id, m.id));
  await deleteUnreferencedPhotos(db, storage, input.coupleId, m.photoIds);
  return true;
}

/** Guarda en recuerdos una foto que llegó por el chat. Si ya estaba guardada, devuelve ese recuerdo. */
export async function saveChatPhotoToMemory(
  db: Db,
  input: { coupleId: string; userId: string; messageId: string },
): Promise<{ ok: true; id: string; already: boolean } | { ok: false }> {
  const [msg] = await db
    .select()
    .from(messages)
    .where(and(eq(messages.id, input.messageId), eq(messages.coupleId, input.coupleId)))
    .limit(1);
  if (!msg || msg.kind !== "photo" || !msg.photoId) return { ok: false };

  const [existing] = await db
    .select({ id: memories.id })
    .from(memories)
    .where(
      and(eq(memories.coupleId, input.coupleId), arrayContains(memories.photoIds, [msg.photoId])),
    )
    .limit(1);
  if (existing) return { ok: true, id: existing.id, already: true };

  const created = await createMemory(db, {
    coupleId: input.coupleId,
    authorId: input.userId,
    title: (msg.body ?? "").trim().slice(0, MAX_TITLE) || "Foto del chat",
    occurredOn: todayLima(msg.createdAt),
    photoIds: [msg.photoId],
    allowAttached: true,
  });
  return created.ok ? { ok: true, id: created.id, already: false } : { ok: false };
}
