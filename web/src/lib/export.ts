import "server-only";
import { asc, eq } from "drizzle-orm";
import type { Db } from "@/db/types";
import {
  answers,
  breakupCheckins,
  breakupJourneys,
  buzzes,
  coachMessages,
  coupleMembers,
  coupleQuestions,
  couples,
  creditLedger,
  journalEntries,
  memories,
  messages,
  aboutMe,
  coupleProposals,
  featureRequests,
  feedback,
  loveLanguage,
  moods,
  petCare,
  payments,
  photos,
  planAnswers,
  planCards,
  questions,
  userSettings,
  users,
} from "@/db/schema";
import { getConsent, listPeriods } from "@/lib/cycle";

const LIMIT = 20_000;

/**
 * Todo lo que Love uu guarda de UNA persona, para que lo descargue. Incluye solo lo que ella
 * escribió o subió; los mensajes, respuestas, diario y fotos de la otra persona no se incluyen.
 */
export async function buildUserExport(db: Db, userId: string) {
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) return null;

  const [settings] = await db
    .select()
    .from(userSettings)
    .where(eq(userSettings.userId, userId))
    .limit(1);

  const spaces = await db
    .select({
      coupleId: couples.id,
      status: couples.status,
      startedOn: couples.startedOn,
      closedAt: couples.closedAt,
      joinedAt: coupleMembers.joinedAt,
      leftAt: coupleMembers.leftAt,
    })
    .from(coupleMembers)
    .innerJoin(couples, eq(couples.id, coupleMembers.coupleId))
    .where(eq(coupleMembers.userId, userId))
    .orderBy(asc(coupleMembers.joinedAt));
  const coupleIds = spaces.map((s) => s.coupleId);

  const myAnswers = await db
    .select({
      day: coupleQuestions.day,
      question: questions.text,
      answer: answers.body,
      answeredAt: answers.answeredAt,
    })
    .from(answers)
    .innerJoin(coupleQuestions, eq(coupleQuestions.id, answers.coupleQuestionId))
    .innerJoin(questions, eq(questions.id, coupleQuestions.questionId))
    .where(eq(answers.userId, userId))
    .orderBy(asc(coupleQuestions.day))
    .limit(LIMIT);

  const myPlans = await db
    .select({ week: planAnswers.weekStart, plan: planCards.text, yes: planAnswers.yes })
    .from(planAnswers)
    .innerJoin(planCards, eq(planCards.id, planAnswers.planCardId))
    .where(eq(planAnswers.userId, userId))
    .limit(LIMIT);

  const cycleConsent = await getConsent(db, userId);
  const cycle = cycleConsent ? (await listPeriods(db, userId)).map((p) => p.start).sort() : [];

  return {
    exportadoEl: new Date().toISOString(),
    aviso:
      "Estos son los datos que Love uu guarda de ti. No incluyen lo que escribió o subió la otra persona de tu espacio.",
    cuenta: {
      id: user.id,
      nombre: user.name,
      correo: user.email,
      fechaDeNacimiento: user.birthDate,
      sexo: user.sex,
      fotoDePerfil: user.avatarKey
        ? { subidaEl: user.avatarUpdatedAt, nota: "El archivo no se incluye; la ves en Yo." }
        : null,
      creadaEl: user.createdAt,
      terminosAceptadosEl: user.termsAcceptedAt,
      versionDeTerminos: user.termsVersion,
    },
    ajustes: settings
      ? {
          horaDeLaPregunta: settings.questionTime,
          recibirZumbidos: settings.receiveBuzz,
          noMolestarDesde: settings.dndStart,
          noMolestarHasta: settings.dndEnd,
          compartirAnimo: settings.shareMood,
          compartirModoCuidados: settings.shareCareMode,
          zonaHoraria: settings.timezone,
        }
      : null,
    espacios: spaces,
    respuestasALaPreguntaDelDia: myAnswers,
    planesDeLaSemana: myPlans,
    animo: await db
      .select({
        dia: moods.day,
        animo: moods.mood,
        notaPrivada: moods.privateNote,
        necesitaCuidados: moods.needsCare,
      })
      .from(moods)
      .where(eq(moods.userId, userId))
      .orderBy(asc(moods.day))
      .limit(LIMIT),
    conoceme: await db
      .select({
        pregunta: aboutMe.questionId,
        respuesta: aboutMe.answer,
        actualizadaEl: aboutMe.updatedAt,
      })
      .from(aboutMe)
      .where(eq(aboutMe.userId, userId)),
    lenguajeDelAmor: await db
      .select({
        respuestas: loveLanguage.picks,
        principal: loveLanguage.top,
        loVeTuPareja: loveLanguage.share,
        actualizadoEl: loveLanguage.updatedAt,
      })
      .from(loveLanguage)
      .where(eq(loveLanguage.userId, userId)),
    comentariosAlEquipo: await db
      .select({ comentario: feedback.body, enviadoEl: feedback.createdAt })
      .from(feedback)
      .where(eq(feedback.userId, userId))
      .orderBy(asc(feedback.createdAt))
      .limit(LIMIT),
    funcionesQuePediste: await db
      .select({ funcion: featureRequests.featureId, pedidaEl: featureRequests.createdAt })
      .from(featureRequests)
      .where(eq(featureRequests.userId, userId)),
    propuestasAbiertas: await db
      .select({
        tipo: coupleProposals.kind,
        valor: coupleProposals.value,
        propuestaEl: coupleProposals.createdAt,
      })
      .from(coupleProposals)
      .where(eq(coupleProposals.userId, userId)),
    cuidadosDeLaMascota: await db
      .select({ dia: petCare.day, cuidado: petCare.kind, hechoEl: petCare.createdAt })
      .from(petCare)
      .where(eq(petCare.userId, userId))
      .orderBy(asc(petCare.createdAt))
      .limit(LIMIT),
    mensajesQueEnviaste: await db
      .select({
        enviadoEl: messages.createdAt,
        tipo: messages.kind,
        texto: messages.body,
        fotoId: messages.photoId,
      })
      .from(messages)
      .where(eq(messages.senderId, userId))
      .orderBy(asc(messages.createdAt))
      .limit(LIMIT),
    zumbidosQueEnviaste: await db
      .select({ enviadoEl: buzzes.createdAt, patron: buzzes.pattern })
      .from(buzzes)
      .where(eq(buzzes.senderId, userId))
      .orderBy(asc(buzzes.createdAt))
      .limit(LIMIT),
    recuerdosQueCreaste: coupleIds.length
      ? await db
          .select({
            id: memories.id,
            titulo: memories.title,
            nota: memories.note,
            fecha: memories.occurredOn,
            fotos: memories.photoIds,
          })
          .from(memories)
          .where(eq(memories.authorId, userId))
          .orderBy(asc(memories.occurredOn))
          .limit(LIMIT)
      : [],
    fotosQueSubiste: await db
      .select({
        id: photos.id,
        subidaEl: photos.createdAt,
        tipo: photos.contentType,
        bytes: photos.sizeBytes,
      })
      .from(photos)
      .where(eq(photos.uploaderId, userId))
      .orderBy(asc(photos.createdAt))
      .limit(LIMIT),
    modoYo: {
      recorrido: await db.select().from(breakupJourneys).where(eq(breakupJourneys.userId, userId)),
      checkIns: await db
        .select({ dia: breakupCheckins.day, animo: breakupCheckins.mood })
        .from(breakupCheckins)
        .where(eq(breakupCheckins.userId, userId))
        .orderBy(asc(breakupCheckins.day)),
      diario: await db
        .select({
          escritaEl: journalEntries.createdAt,
          dia: journalEntries.dayNumber,
          animo: journalEntries.mood,
          texto: journalEntries.body,
        })
        .from(journalEntries)
        .where(eq(journalEntries.userId, userId))
        .orderBy(asc(journalEntries.createdAt))
        .limit(LIMIT),
      conversacionConElCoach: await db
        .select({
          enviadoEl: coachMessages.createdAt,
          quien: coachMessages.role,
          texto: coachMessages.body,
        })
        .from(coachMessages)
        .where(eq(coachMessages.userId, userId))
        .orderBy(asc(coachMessages.createdAt))
        .limit(LIMIT),
    },
    registroDeCiclo: cycleConsent
      ? {
          aceptadoEl: cycleConsent.acceptedAt,
          sugerirCuidados: cycleConsent.suggestCareMode,
          iniciosDePeriodo: cycle,
        }
      : null,
    pagos: await db
      .select({
        fecha: payments.createdAt,
        producto: payments.product,
        montoEnSoles: payments.amountCents,
        numeroDeOperacion: payments.operationCode,
        nombreEnYape: payments.yapeName,
        estado: payments.status,
      })
      .from(payments)
      .where(eq(payments.userId, userId))
      .orderBy(asc(payments.createdAt)),
    creditosQueCompraste: await db
      .select({
        fecha: creditLedger.createdAt,
        cantidad: creditLedger.amount,
        motivo: creditLedger.reason,
      })
      .from(creditLedger)
      .where(eq(creditLedger.userId, userId))
      .orderBy(asc(creditLedger.createdAt)),
  };
}
