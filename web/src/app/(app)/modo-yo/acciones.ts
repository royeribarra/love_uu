"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { askCoach, clearCoachHistory, coachEnabled, type CoachResult } from "@/lib/coach";
import {
  closeSpace,
  deleteMyUploads,
  markNoticeSeen,
  proposeReturn,
  withdrawReturn,
} from "@/lib/closing";
import { todayLima } from "@/lib/dates";
import { MOOD_IDS } from "@/lib/mood";
import {
  MAX_ENTRY,
  addJournalEntry,
  deleteJournalEntry,
  modoYoDay,
  saveCheckin,
} from "@/lib/modoyo";
import { getPlus } from "@/lib/payments";
import { sendToUser } from "@/lib/push";
import { requireClosedNotice, requireModoYo, requireReady } from "@/lib/session";
import { getStorage } from "@/lib/storage";
import { firstName } from "@/lib/ui";

const field = (fd: FormData, name: string) => String(fd.get(name) ?? "");

/* ───────────── Cerrar el espacio ───────────── */

/** Cualquiera de los dos puede cerrar, sin permiso de la otra persona. */
export async function closeSpaceAction(fd: FormData) {
  const state = await requireReady();
  const db = await getDb();
  const res = await closeSpace(db, {
    coupleId: state.couple!.id,
    userId: state.user.id,
    farewell: field(fd, "farewell"),
  });
  if (!res.ok) redirect("/continuar");
  if (res.partnerId) {
    const partnerId = res.partnerId;
    const who = firstName(state.user.name, "Tu pareja");
    // Mensaje corto y sin detalles: lo importante se lee con calma dentro de la app.
    after(() =>
      sendToUser(db, partnerId, {
        title: "Love uu",
        body: `${who} cerró su espacio compartido. Estamos aquí contigo.`,
        url: "/aviso-cierre",
        tag: "cierre",
        quiet: true,
      }),
    );
  }
  redirect("/modo-yo");
}

export async function markNoticeSeenAction() {
  const state = await requireClosedNotice();
  await markNoticeSeen(await getDb(), state.user.id);
  redirect("/modo-yo");
}

/* ───────────── Hoy ───────────── */

export async function checkinAction(mood: string): Promise<boolean> {
  const parsed = z.enum(MOOD_IDS).safeParse(mood);
  if (!parsed.success) return false;
  const state = await requireModoYo();
  await saveCheckin(await getDb(), { userId: state.user.id, day: todayLima(), mood: parsed.data });
  revalidatePath("/modo-yo");
  return true;
}

/* ───────────── Diario ───────────── */

const entrySchema = z.object({
  body: z.string().trim().min(1).max(MAX_ENTRY),
  mood: z.enum(MOOD_IDS).nullable().optional(),
});

export async function addJournalAction(input: z.input<typeof entrySchema>): Promise<boolean> {
  const parsed = entrySchema.safeParse(input);
  if (!parsed.success) return false;
  const state = await requireModoYo();
  const ok = await addJournalEntry(await getDb(), {
    userId: state.user.id,
    dayNumber: modoYoDay(state.journey.startedAt),
    mood: parsed.data.mood ?? null,
    body: parsed.data.body,
  });
  if (ok) revalidatePath("/diario");
  return ok;
}

export async function deleteJournalAction(id: string): Promise<boolean> {
  if (!z.uuid().safeParse(id).success) return false;
  const state = await requireModoYo();
  const ok = await deleteJournalEntry(await getDb(), state.user.id, id);
  if (ok) revalidatePath("/diario");
  return ok;
}

/* ───────────── Cápsula ───────────── */

export async function proposeReturnAction(): Promise<{ ok: boolean; reopened: boolean }> {
  const state = await requireModoYo();
  const db = await getDb();
  const res = await proposeReturn(db, { coupleId: state.couple!.id, userId: state.user.id });
  if (!res.ok) return { ok: false, reopened: false };
  if (res.reopened) {
    const ids = [state.user.id, state.partner?.id].filter((x): x is string => !!x);
    after(async () => {
      for (const id of ids) {
        await sendToUser(db, id, {
          title: "Love uu",
          body: "Los dos quisieron volver. Su espacio está abierto otra vez 💛",
          url: "/inicio",
          tag: "cierre",
        });
      }
    });
  }
  revalidatePath("/capsula");
  return { ok: true, reopened: res.reopened };
}

export async function withdrawReturnAction(): Promise<void> {
  const state = await requireModoYo();
  await withdrawReturn(await getDb(), { coupleId: state.couple!.id, userId: state.user.id });
  revalidatePath("/capsula");
}

export async function deleteMyUploadsAction(): Promise<{ photos: number; memories: number }> {
  const state = await requireModoYo();
  return deleteMyUploads(await getDb(), getStorage(), {
    coupleId: state.couple!.id,
    userId: state.user.id,
  });
}

/* ───────────── Coach con IA (solo Plus) ───────────── */

export type CoachActionResult = CoachResult | { ok: false; reason: "plus" | "disabled" };

export async function coachSendAction(text: string): Promise<CoachActionResult> {
  const state = await requireModoYo();
  const db = await getDb();
  if (!coachEnabled()) return { ok: false, reason: "disabled" };
  if (!(await getPlus(db, state.couple!.id)).active) return { ok: false, reason: "plus" };
  return askCoach(db, { userId: state.user.id, text: String(text ?? "") });
}

export async function coachClearAction(): Promise<void> {
  const state = await requireModoYo();
  await clearCoachHistory(await getDb(), state.user.id);
  revalidatePath("/coach/conversar");
}
