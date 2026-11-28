import { and, desc, eq, gt } from "drizzle-orm";
import type { Db } from "@/db/types";
import { buzzes, messages, photos } from "@/db/schema";
import type { BuzzPattern } from "@/lib/buzz";

export const MAX_MESSAGE = 1000;
const PAGE = 60;

export type ChatItem =
  | { kind: "text"; id: string; mine: boolean; body: string; at: string }
  | {
      kind: "photo";
      id: string;
      mine: boolean;
      photoId: string;
      caption: string | null;
      at: string;
    }
  | { kind: "buzz"; id: string; mine: boolean; pattern: BuzzPattern; at: string };

/** Mensajes y zumbidos juntos, en orden. Con `after` solo trae los nuevos. */
export async function listChat(
  db: Db,
  input: { coupleId: string; userId: string; after?: Date },
): Promise<ChatItem[]> {
  const msgWhere = input.after
    ? and(eq(messages.coupleId, input.coupleId), gt(messages.createdAt, input.after))
    : eq(messages.coupleId, input.coupleId);
  const buzzWhere = input.after
    ? and(eq(buzzes.coupleId, input.coupleId), gt(buzzes.createdAt, input.after))
    : eq(buzzes.coupleId, input.coupleId);

  const [msgs, bzz] = await Promise.all([
    db.select().from(messages).where(msgWhere).orderBy(desc(messages.createdAt)).limit(PAGE),
    db.select().from(buzzes).where(buzzWhere).orderBy(desc(buzzes.createdAt)).limit(PAGE),
  ]);

  const items: ChatItem[] = [
    ...msgs.flatMap((m): ChatItem[] => {
      const mine = m.senderId === input.userId;
      const at = m.createdAt.toISOString();
      if (m.kind === "text" && m.body) return [{ kind: "text", id: m.id, mine, body: m.body, at }];
      if (m.kind === "photo" && m.photoId) {
        return [{ kind: "photo", id: m.id, mine, photoId: m.photoId, caption: m.body, at }];
      }
      return [];
    }),
    ...bzz.map((b) => ({
      kind: "buzz" as const,
      id: b.id,
      mine: b.senderId === input.userId,
      pattern: b.pattern,
      at: b.createdAt.toISOString(),
    })),
  ];
  items.sort((a, b) => a.at.localeCompare(b.at));
  return items.slice(-PAGE);
}

export async function sendMessage(
  db: Db,
  input: { coupleId: string; senderId: string; body: string },
): Promise<ChatItem | null> {
  const body = input.body.trim().slice(0, MAX_MESSAGE);
  if (!body) return null;
  const [row] = await db
    .insert(messages)
    .values({ coupleId: input.coupleId, senderId: input.senderId, kind: "text", body })
    .returning();
  return { kind: "text", id: row.id, mine: true, body, at: row.createdAt.toISOString() };
}

/** Manda una foto ya subida (por esta persona, a esta pareja y sin usar todavía). */
export async function sendPhotoMessage(
  db: Db,
  input: { coupleId: string; senderId: string; photoId: string; caption?: string },
): Promise<ChatItem | null> {
  const [photo] = await db
    .select({ id: photos.id })
    .from(photos)
    .where(
      and(
        eq(photos.id, input.photoId),
        eq(photos.coupleId, input.coupleId),
        eq(photos.uploaderId, input.senderId),
      ),
    )
    .limit(1);
  if (!photo) return null;
  const [used] = await db
    .select({ id: messages.id })
    .from(messages)
    .where(eq(messages.photoId, photo.id))
    .limit(1);
  if (used) return null;
  const caption = (input.caption ?? "").trim().slice(0, MAX_MESSAGE) || null;
  const [row] = await db
    .insert(messages)
    .values({
      coupleId: input.coupleId,
      senderId: input.senderId,
      kind: "photo",
      photoId: photo.id,
      body: caption,
    })
    .returning();
  return {
    kind: "photo",
    id: row.id,
    mine: true,
    photoId: photo.id,
    caption,
    at: row.createdAt.toISOString(),
  };
}
