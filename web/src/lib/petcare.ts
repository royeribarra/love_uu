import { and, asc, eq, gt, sql } from "drizzle-orm";
import type { Db } from "@/db/types";
import { petCare, users } from "@/db/schema";
import { addDays } from "@/lib/dates";

export type CareKind = "feed" | "play" | "bath";
export const FEEDS_PER_DAY = 2;
export const BATH_EVERY_DAYS = 7;

export type CareEntry = { userId: string; name: string; at: string; day: string };
/** Cuidados de hoy (y el último baño de la semana) vistos por los dos. */
export type CareView = { feeds: CareEntry[]; play: CareEntry | null; bath: CareEntry | null };

export async function getCareView(db: Db, coupleId: string, today: string): Promise<CareView> {
  const since = addDays(today, -(BATH_EVERY_DAYS - 1)); // el baño vale 7 días contando hoy
  const rows = await db
    .select({
      kind: petCare.kind,
      userId: petCare.userId,
      name: users.name,
      at: petCare.createdAt,
      day: petCare.day,
    })
    .from(petCare)
    .innerJoin(users, eq(users.id, petCare.userId))
    .where(and(eq(petCare.coupleId, coupleId), gt(petCare.day, addDays(since, -1))))
    .orderBy(asc(petCare.createdAt));
  const entry = (r: (typeof rows)[number]): CareEntry => ({
    userId: r.userId,
    name: r.name.trim().split(/\s+/)[0] || "Tu pareja",
    at: r.at.toISOString(),
    day: r.day,
  });
  const todays = rows.filter((r) => r.day === today);
  const baths = rows.filter((r) => r.kind === "bath");
  return {
    feeds: todays.filter((r) => r.kind === "feed").map(entry),
    play: todays.find((r) => r.kind === "play")
      ? entry(todays.find((r) => r.kind === "play")!)
      : null,
    bath: baths.length ? entry(baths[baths.length - 1]) : null,
  };
}

export type CareResult =
  { ok: true; view: CareView } | { ok: false; reason: "done"; view: CareView };

/**
 * Registra un cuidado si todavía toca: comida hasta 2 al día, jugar 1 al día y baño si no hubo
 * otro en los últimos 7 días. El límite se comprueba en el mismo INSERT. Si los dos tocan a la
 * vez puede colarse uno de más; no pasa nada grave (es solo la felicidad de la mascota).
 */
export async function doCare(
  db: Db,
  input: { coupleId: string; userId: string; kind: CareKind; today: string },
): Promise<CareResult> {
  const { coupleId, userId, kind, today } = input;
  const limit =
    kind === "feed"
      ? sql`(select count(*) from pet_care where couple_id = ${coupleId}::uuid
              and kind = 'feed' and day = ${today}::date) < ${FEEDS_PER_DAY}`
      : kind === "play"
        ? sql`not exists (select 1 from pet_care where couple_id = ${coupleId}::uuid
              and kind = 'play' and day = ${today}::date)`
        : sql`not exists (select 1 from pet_care where couple_id = ${coupleId}::uuid
              and kind = 'bath' and day > ${addDays(today, -BATH_EVERY_DAYS)}::date)`;
  const res = (await db.execute(sql`
    insert into pet_care (couple_id, user_id, kind, day)
    select ${coupleId}::uuid, ${userId}::uuid, ${kind}::pet_care_kind, ${today}::date
    where ${limit}
    returning id`)) as unknown as { rows: unknown[] };
  const view = await getCareView(db, coupleId, today);
  return res.rows.length ? { ok: true, view } : { ok: false, reason: "done", view };
}
