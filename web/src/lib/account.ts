import { and, eq, isNull } from "drizzle-orm";
import type { Db } from "@/db/types";
import {
  aboutMe,
  answers,
  breakupCheckins,
  breakupJourneys,
  buzzes,
  coachMessages,
  coupleMembers,
  coupleProposals,
  dateReminderLog,
  featureRequests,
  feedback,
  couples,
  cycleConsents,
  cycleEntries,
  journalEntries,
  loveLanguage,
  messages,
  moods,
  notificationReads,
  payments,
  petCare,
  photos,
  planAnswers,
  pushSubscriptions,
  reconciliationProposals,
  userSettings,
  users,
} from "@/db/schema";
import { closeSpace, deleteMyUploads } from "@/lib/closing";
import { removeAvatar } from "@/lib/avatar";
import { CONFIRM_WORD, DELETED_NAME } from "@/lib/constants";
import type { Storage } from "@/lib/storage";

export type DeleteAccountResult =
  | { ok: true; partnerId: string | null; closedSpace: boolean }
  | { ok: false; reason: "confirm" | "not-found" };

/**
 * Borra la cuenta. La fila de la persona se conserva anonimizada (para no romper pagos ni
 * créditos, que son registros contables) y se borra todo lo personal: perfil, ánimo, diario,
 * ciclo, conversaciones, fotos, mensajes y respuestas. Si el espacio estaba activo, se cierra
 * igual que si ella lo hubiera cerrado, para que la otra persona reciba el aviso cuidadoso.
 * Se puede repetir sin efecto extra.
 */
export async function deleteAccount(
  db: Db,
  storage: Storage,
  input: { userId: string; confirm: string; now?: Date },
): Promise<DeleteAccountResult> {
  if (input.confirm.trim().toUpperCase() !== CONFIRM_WORD) return { ok: false, reason: "confirm" };
  const now = input.now ?? new Date();
  const userId = input.userId;

  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) return { ok: false, reason: "not-found" };
  if (user.deletedAt) return { ok: true, partnerId: null, closedSpace: false };

  let partnerId: string | null = null;
  let closedSpace = false;

  const [membership] = await db
    .select({ coupleId: coupleMembers.coupleId, status: couples.status })
    .from(coupleMembers)
    .innerJoin(couples, eq(couples.id, coupleMembers.coupleId))
    .where(and(eq(coupleMembers.userId, userId), isNull(coupleMembers.leftAt)))
    .limit(1);

  if (membership?.status === "active") {
    const closed = await closeSpace(db, { coupleId: membership.coupleId, userId, now });
    if (closed.ok) {
      partnerId = closed.partnerId;
      closedSpace = true;
    }
  } else if (membership?.status === "pending") {
    const members = await db
      .select({ id: coupleMembers.userId })
      .from(coupleMembers)
      .where(and(eq(coupleMembers.coupleId, membership.coupleId), isNull(coupleMembers.leftAt)));
    // Si estaba esperando sola o solo, el espacio vacío no tiene sentido: se borra.
    if (members.length <= 1) await db.delete(couples).where(eq(couples.id, membership.coupleId));
  }

  // Todo lo que subió, en cualquier espacio en el que haya estado.
  const coupleIds = [
    ...new Set(
      (
        await db.select({ c: photos.coupleId }).from(photos).where(eq(photos.uploaderId, userId))
      ).map((r) => r.c),
    ),
  ];
  for (const coupleId of coupleIds) await deleteMyUploads(db, storage, { coupleId, userId });
  // Recuerdos suyos que no tenían fotos propias (por si acaso).
  await db.delete(photos).where(eq(photos.uploaderId, userId));

  await db
    .update(coupleMembers)
    .set({ leftAt: now })
    .where(and(eq(coupleMembers.userId, userId), isNull(coupleMembers.leftAt)));

  // Datos personales.
  await removeAvatar(db, storage, userId);
  await db.delete(answers).where(eq(answers.userId, userId));
  await db.delete(planAnswers).where(eq(planAnswers.userId, userId));
  await db.delete(buzzes).where(eq(buzzes.senderId, userId));
  await db.delete(moods).where(eq(moods.userId, userId));
  await db.delete(petCare).where(eq(petCare.userId, userId));
  await db.delete(coupleProposals).where(eq(coupleProposals.userId, userId));
  await db.delete(dateReminderLog).where(eq(dateReminderLog.userId, userId));
  await db.delete(aboutMe).where(eq(aboutMe.userId, userId));
  await db.delete(loveLanguage).where(eq(loveLanguage.userId, userId));
  await db.delete(featureRequests).where(eq(featureRequests.userId, userId));
  await db.delete(feedback).where(eq(feedback.userId, userId));
  await db.delete(notificationReads).where(eq(notificationReads.userId, userId));
  await db.delete(messages).where(eq(messages.senderId, userId));
  await db.delete(journalEntries).where(eq(journalEntries.userId, userId));
  await db.delete(breakupCheckins).where(eq(breakupCheckins.userId, userId));
  await db.delete(breakupJourneys).where(eq(breakupJourneys.userId, userId));
  await db.delete(coachMessages).where(eq(coachMessages.userId, userId));
  await db.delete(cycleEntries).where(eq(cycleEntries.userId, userId));
  await db.delete(cycleConsents).where(eq(cycleConsents.userId, userId));
  await db.delete(pushSubscriptions).where(eq(pushSubscriptions.userId, userId));
  await db.delete(reconciliationProposals).where(eq(reconciliationProposals.userId, userId));
  await db.delete(userSettings).where(eq(userSettings.userId, userId));
  // El nombre con el que pagó por Yape es un dato personal; el monto y la operación se guardan.
  await db.update(payments).set({ yapeName: null }).where(eq(payments.userId, userId));

  // La fila se anonimiza. googleId queda con una marca única: así esa cuenta de Google ya no
  // entra a esta fila y, si vuelve a registrarse, empieza desde cero.
  await db
    .update(users)
    .set({
      name: DELETED_NAME,
      email: null,
      phone: null,
      googleId: `deleted:${userId}`,
      birthDate: null,
      sex: null,
      deletedAt: now,
    })
    .where(eq(users.id, userId));

  return { ok: true, partnerId, closedSpace };
}
