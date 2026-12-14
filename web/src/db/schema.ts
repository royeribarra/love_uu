import { relations, sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  time,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/* ───────────── Enums ───────────── */

export const coupleStatus = pgEnum("couple_status", [
  "pending", // creado, falta que la pareja acepte
  "active",
  "capsule", // cerrado: cápsula 30 días (Modo yo)
  "archived", // archivado 2 años
  "deleted",
]);
export const petSpecies = pgEnum("pet_species", ["dog", "cat"]);
export const moodLevel = pgEnum("mood_level", ["mal", "bajon", "normal", "bien", "feliz"]);
export const buzzPattern = pgEnum("buzz_pattern", ["toque", "doble", "extrano", "llamame"]);
export const memoryKind = pgEnum("memory_kind", ["photo", "milestone"]);
export const messageKind = pgEnum("message_kind", ["text", "photo", "buzz"]);
export const paymentStatus = pgEnum("payment_status", ["pending", "approved", "rejected"]);
export const paymentProduct = pgEnum("payment_product", [
  "plus_monthly",
  "plus_yearly",
  "credits_100",
  "credits_250",
  "credits_600",
]);
export const planTier = pgEnum("plan_tier", ["monthly", "yearly"]);
export const subscriptionStatus = pgEnum("subscription_status", ["active", "canceled", "expired"]);
export const creditReason = pgEnum("credit_reason", [
  "purchase",
  "monthly_gift",
  "spend",
  "refund",
]);
export const itemKind = pgEnum("item_kind", ["breed", "accessory", "bed", "buzz"]);
export const coachRole = pgEnum("coach_role", ["user", "assistant"]);
export const petCareKind = pgEnum("pet_care_kind", ["feed", "play", "bath"]);
export const proposalKind = pgEnum("proposal_kind", ["started_on", "pet_name"]);
/** Solo decide si se muestra el registro de ciclo. "nd" = prefiere no decirlo. */
export const userSex = pgEnum("user_sex", ["mujer", "hombre", "nd"]);

/* ───────────── Usuarios y pareja ───────────── */

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    phone: text("phone").unique(), // E.164, ej. +51999999999
    googleId: text("google_id").unique(),
    email: text("email"),
    name: text("name").notNull(),
    birthDate: date("birth_date"), // verificar 18+ en la API
    sex: userSex("sex"),
    /** Foto de perfil privada (lib/avatar): clave en el almacenamiento, tipo y cuándo se subió. */
    avatarKey: text("avatar_key"),
    avatarType: text("avatar_type"),
    avatarUpdatedAt: timestamp("avatar_updated_at", { withTimezone: true }),
    /** Cuándo y qué versión de los Términos y la Política aceptó al crear la cuenta. */
    termsAcceptedAt: timestamp("terms_accepted_at", { withTimezone: true }),
    termsVersion: text("terms_version"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    /** Desactivada por el equipo (/admin/usuarios): no puede entrar. Se puede reactivar. */
    disabledAt: timestamp("disabled_at", { withTimezone: true }),
  },
  (t) => [check("users_login_method", sql`${t.phone} is not null or ${t.googleId} is not null`)],
);

/** «Conóceme»: respuestas de la persona (las ve su pareja). `questionId` viene de lib/conoceme. */
export const aboutMe = pgTable(
  "about_me",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    questionId: text("question_id").notNull(),
    answer: text("answer").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.questionId] })],
);

/** Resultado del test del lenguaje del amor (lib/lenguaje). La pareja lo ve solo si `share`. */
export const loveLanguage = pgTable("love_language", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  picks: text("picks").array().notNull(), // una elección por par, en orden
  top: text("top").notNull(), // lenguaje principal
  share: boolean("share").notNull().default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** «Avísame cuando salga»: quién pidió cada función «Muy pronto» (ids en lib/proximamente-data). */
export const featureRequests = pgTable(
  "feature_requests",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    featureId: text("feature_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    /** Cuándo se le avisó que salió (null = todavía no). */
    notifiedAt: timestamp("notified_at", { withTimezone: true }),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.featureId] }),
    index("feature_requests_feature_idx").on(t.featureId),
  ],
);

/** «Ayúdanos a mejorar»: comentarios para el equipo (lib/feedback). La pareja nunca los ve. */
export const feedback = pgTable(
  "feedback",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    /** Cuándo lo marcó como leído el equipo. */
    readAt: timestamp("read_at", { withTimezone: true }),
  },
  (t) => [
    index("feedback_created_idx").on(t.createdAt),
    index("feedback_user_idx").on(t.userId, t.createdAt),
  ],
);

/**
 * Notificaciones que ya leí (bandeja del logo de Inicio). La lista se arma en lib/avisos con lo
 * de los últimos 7 días; aquí solo se guarda qué ids leyó cada persona. Se limpia en el cron.
 */
export const notificationReads = pgTable(
  "notification_reads",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    avisoId: text("aviso_id").notNull(),
    readAt: timestamp("read_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.avisoId] }),
    index("notification_reads_read_idx").on(t.readAt),
  ],
);

export const userSettings = pgTable("user_settings", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  questionTime: time("question_time").notNull().default("20:00"),
  receiveBuzz: boolean("receive_buzz").notNull().default(true),
  dndStart: time("dnd_start").notNull().default("23:00"),
  dndEnd: time("dnd_end").notNull().default("07:00"),
  shareMood: boolean("share_mood").notNull().default(true), // "Mi ánimo del día"
  shareCareMode: boolean("share_care_mode").notNull().default(true),
  timezone: text("timezone").notNull().default("America/Lima"),
  lastQuestionPushOn: date("last_question_push_on"), // evita mandar el recordatorio dos veces
});

/** Un registro por navegador o celular donde la persona activó los avisos. */
export const pushSubscriptions = pgTable(
  "push_subscriptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    endpoint: text("endpoint").notNull().unique(),
    p256dh: text("p256dh").notNull(),
    auth: text("auth").notNull(),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("push_subscriptions_user_idx").on(t.userId)],
);

/** El "espacio" de la pareja. */
export const couples = pgTable(
  "couples",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    inviteCode: text("invite_code").notNull().unique(), // ej. K7P2QX
    inviteExpiresAt: timestamp("invite_expires_at", { withTimezone: true }).notNull(),
    status: coupleStatus("status").notNull().default("pending"),
    startedOn: date("started_on"), // fecha en que empezaron
    createdBy: uuid("created_by").references(() => users.id),
    closedBy: uuid("closed_by").references(() => users.id),
    closedAt: timestamp("closed_at", { withTimezone: true }),
    farewellMessage: text("farewell_message"),
    capsuleEndsAt: timestamp("capsule_ends_at", { withTimezone: true }), // closedAt + 30 días
    archiveEndsAt: timestamp("archive_ends_at", { withTimezone: true }), // + 2 años
    storageUsedBytes: bigint("storage_used_bytes", { mode: "number" }).notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("couples_status_idx").on(t.status)],
);

/** Máximo 2 miembros por pareja (validar en la API). */
export const coupleMembers = pgTable(
  "couple_members",
  {
    coupleId: uuid("couple_id")
      .notNull()
      .references(() => couples.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    rulesAcceptedAt: timestamp("rules_accepted_at", { withTimezone: true }),
    joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
    leftAt: timestamp("left_at", { withTimezone: true }),
  },
  (t) => [
    primaryKey({ columns: [t.coupleId, t.userId] }),
    index("couple_members_user_idx").on(t.userId),
    // Una persona solo puede estar en un espacio a la vez.
    uniqueIndex("couple_members_one_active_per_user")
      .on(t.userId)
      .where(sql`${t.leftAt} is null`),
  ],
);

/* ───────────── Mascota, catálogo y créditos ───────────── */

export const pets = pgTable("pets", {
  coupleId: uuid("couple_id")
    .primaryKey()
    .references(() => couples.id, { onDelete: "cascade" }),
  species: petSpecies("species").notNull(),
  name: text("name").notNull(),
  breedItemId: uuid("breed_item_id"), // raza equipada (items.kind = breed)
  level: smallint("level").notNull().default(1),
  streakDays: integer("streak_days").notNull().default(0),
  lastStreakOn: date("last_streak_on"),
  totalDays: integer("total_days").notNull().default(0), // días que respondieron los dos
});

/**
 * Cuidados de la mascota, compartidos por la pareja: comida (2 al día), jugar (1 al día) y baño
 * (1 por semana). `day` es la fecha de Lima en que se hizo. Los límites se comprueban al insertar.
 */
export const petCare = pgTable(
  "pet_care",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    coupleId: uuid("couple_id")
      .notNull()
      .references(() => couples.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: petCareKind("kind").notNull(),
    day: date("day").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("pet_care_couple_day_idx").on(t.coupleId, t.day)],
);

/**
 * Cambios que una persona propone y que solo valen si la otra los acepta: la fecha de inicio
 * (`started_on`, valor "YYYY-MM-DD") y el nombre de la mascota (`pet_name`). Una propuesta
 * abierta por persona y por tipo; proponer de nuevo la reemplaza.
 */
export const coupleProposals = pgTable(
  "couple_proposals",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    coupleId: uuid("couple_id")
      .notNull()
      .references(() => couples.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: proposalKind("kind").notNull(),
    value: text("value").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("couple_proposals_one_open").on(t.coupleId, t.userId, t.kind)],
);

export const items = pgTable("items", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  kind: itemKind("kind").notNull(),
  name: text("name").notNull(),
  priceCredits: integer("price_credits").notNull(),
  plusOnly: boolean("plus_only").notNull().default(false),
  active: boolean("active").notNull().default(true),
});

/** Lo comprado queda con la pareja aunque cancelen la membresía. */
export const coupleItems = pgTable(
  "couple_items",
  {
    coupleId: uuid("couple_id")
      .notNull()
      .references(() => couples.id, { onDelete: "cascade" }),
    itemId: uuid("item_id")
      .notNull()
      .references(() => items.id),
    equipped: boolean("equipped").notNull().default(false),
    acquiredAt: timestamp("acquired_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.coupleId, t.itemId] })],
);

/** Libro de movimientos. El saldo = suma de `amount`. */
export const creditLedger = pgTable(
  "credit_ledger",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    coupleId: uuid("couple_id")
      .notNull()
      .references(() => couples.id, { onDelete: "cascade" }),
    userId: uuid("user_id").references(() => users.id),
    amount: integer("amount").notNull(), // + compra/regalo, - gasto
    reason: creditReason("reason").notNull(),
    itemId: uuid("item_id").references(() => items.id),
    /** Clave que evita registrar dos veces lo mismo ("payment:<id>", "gift:<pareja>:2026-11"). */
    refKey: text("ref_key").unique(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("credit_ledger_couple_idx").on(t.coupleId)],
);

/** Pagos con Yape que la persona avisa y tú verificas a mano. */
export const payments = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    coupleId: uuid("couple_id")
      .notNull()
      .references(() => couples.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    product: paymentProduct("product").notNull(),
    amountCents: integer("amount_cents").notNull(), // soles × 100, el precio de ese momento
    operationCode: text("operation_code").notNull(), // número de operación que muestra Yape
    yapeName: text("yape_name"), // nombre con el que pagó, para encontrarlo
    status: paymentStatus("status").notNull().default("pending"),
    reviewedBy: uuid("reviewed_by").references(() => users.id),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    rejectReason: text("reject_reason"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("payments_status_idx").on(t.status, t.createdAt),
    index("payments_couple_idx").on(t.coupleId, t.createdAt),
    // Un mismo número de operación no se puede usar dos veces (salvo que se haya rechazado).
    uniqueIndex("payments_operation_active")
      .on(sql`lower(${t.operationCode})`)
      .where(sql`${t.status} <> 'rejected'`),
  ],
);

export const subscriptions = pgTable(
  "subscriptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    coupleId: uuid("couple_id")
      .notNull()
      .references(() => couples.id, { onDelete: "cascade" }),
    payerUserId: uuid("payer_user_id")
      .notNull()
      .references(() => users.id),
    tier: planTier("tier").notNull(),
    status: subscriptionStatus("status").notNull().default("active"),
    /** Pago que originó este período (null si lo regalaste o lo diste a mano). */
    paymentId: uuid("payment_id").unique(),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull().defaultNow(),
    currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("subscriptions_couple_idx").on(t.coupleId)],
);

/* ───────────── Pregunta del día y coincidencias ───────────── */

export const questions = pgTable("questions", {
  id: uuid("id").primaryKey().defaultRandom(),
  position: integer("position").notNull().unique(), // orden en que se asignan
  text: text("text").notNull(),
  theme: text("theme"), // preguntas temáticas son de Plus
  plusOnly: boolean("plus_only").notNull().default(false),
});

/** Pregunta asignada a la pareja en una fecha. */
export const coupleQuestions = pgTable(
  "couple_questions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    coupleId: uuid("couple_id")
      .notNull()
      .references(() => couples.id, { onDelete: "cascade" }),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id),
    day: date("day").notNull(),
  },
  (t) => [uniqueIndex("couple_questions_couple_day").on(t.coupleId, t.day)],
);

/**
 * Regla de revelación: la API solo devuelve la respuesta de la pareja
 * si el usuario que consulta ya respondió.
 */
export const answers = pgTable(
  "answers",
  {
    coupleQuestionId: uuid("couple_question_id")
      .notNull()
      .references(() => coupleQuestions.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    reaction: text("reaction"), // emoji que deja la pareja
    comment: text("comment"),
    answeredAt: timestamp("answered_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.coupleQuestionId, t.userId] })],
);

export const planCards = pgTable("plan_cards", {
  id: uuid("id").primaryKey().defaultRandom(),
  position: integer("position").notNull().unique(),
  text: text("text").notNull(), // "Cocinar juntos"
  active: boolean("active").notNull().default(true),
});

/**
 * «Nuestros planes»: lo que la pareja hace con un plan en el que coincidió. Se agenda con fecha
 * y hora (`scheduledAt`) y se marca como cumplido (`doneAt`). Una fila por pareja y plan.
 */
export const couplePlans = pgTable(
  "couple_plans",
  {
    coupleId: uuid("couple_id")
      .notNull()
      .references(() => couples.id, { onDelete: "cascade" }),
    planCardId: uuid("plan_card_id")
      .notNull()
      .references(() => planCards.id),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    scheduledBy: uuid("scheduled_by").references(() => users.id, { onDelete: "set null" }),
    doneAt: timestamp("done_at", { withTimezone: true }),
    doneBy: uuid("done_by").references(() => users.id, { onDelete: "set null" }),
    /** Cuándo se mandó el recordatorio de 1 día antes y el de 2 horas antes (se borran al reagendar). */
    remindedDayAt: timestamp("reminded_day_at", { withTimezone: true }),
    remindedHoursAt: timestamp("reminded_hours_at", { withTimezone: true }),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.coupleId, t.planCardId] }),
    index("couple_plans_scheduled_idx").on(t.scheduledAt),
  ],
);

/** Ruleta de planes: 3 intentos por pareja y por día (fecha de Lima), con el último plan que salió. */
export const planSpins = pgTable(
  "plan_spins",
  {
    coupleId: uuid("couple_id")
      .notNull()
      .references(() => couples.id, { onDelete: "cascade" }),
    day: date("day").notNull(),
    count: smallint("count").notNull().default(0),
    pickCardId: uuid("pick_card_id").references(() => planCards.id),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.coupleId, t.day] })],
);

/** «Recordarnos» en Nuestras fechas: avisos 5 días y 1 día antes de sus fechas. Uno por pareja. */
export const dateReminderPrefs = pgTable("date_reminder_prefs", {
  coupleId: uuid("couple_id")
    .primaryKey()
    .references(() => couples.id, { onDelete: "cascade" }),
  fiveDays: boolean("five_days").notNull().default(true),
  oneDay: boolean("one_day").notNull().default(true),
  updatedBy: uuid("updated_by").references(() => users.id, { onDelete: "set null" }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Avisos de fechas ya enviados (por persona), para no repetirlos. */
export const dateReminderLog = pgTable(
  "date_reminder_log",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    eventDate: date("event_date").notNull(),
    eventKey: text("event_key").notNull(), // "aniversario", "mesario-5", "cumple-<userId>"
    lead: smallint("lead").notNull(), // 5 o 1 días antes
    sentAt: timestamp("sent_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.eventDate, t.eventKey, t.lead] })],
);

/** Un "no" nunca se muestra a la pareja. Coincidencia = ambos con yes = true. */
export const planAnswers = pgTable(
  "plan_answers",
  {
    coupleId: uuid("couple_id")
      .notNull()
      .references(() => couples.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    planCardId: uuid("plan_card_id")
      .notNull()
      .references(() => planCards.id),
    weekStart: date("week_start").notNull(),
    yes: boolean("yes").notNull(),
  },
  (t) => [primaryKey({ columns: [t.coupleId, t.userId, t.planCardId, t.weekStart] })],
);

/* ───────────── Zumbidos, ánimo, chat ───────────── */

export const buzzes = pgTable(
  "buzzes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    coupleId: uuid("couple_id")
      .notNull()
      .references(() => couples.id, { onDelete: "cascade" }),
    senderId: uuid("sender_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    pattern: buzzPattern("pattern").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  // Límite de 5 seguidos y horario No molestar se validan en la API.
  (t) => [index("buzzes_couple_created_idx").on(t.coupleId, t.createdAt)],
);

export const moods = pgTable(
  "moods",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    day: date("day").notNull(),
    mood: moodLevel("mood"), // puede activar cuidados sin elegir ánimo
    privateNote: text("private_note"), // nunca se expone a la pareja
    needsCare: boolean("needs_care").notNull().default(false),
    /** Cuándo se le avisó a la pareja que necesita cuidados (una vez por día). */
    careNotifiedAt: timestamp("care_notified_at", { withTimezone: true }),
  },
  (t) => [primaryKey({ columns: [t.userId, t.day] })],
);

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    coupleId: uuid("couple_id")
      .notNull()
      .references(() => couples.id, { onDelete: "cascade" }),
    senderId: uuid("sender_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: messageKind("kind").notNull().default("text"),
    body: text("body"),
    photoId: uuid("photo_id").references(() => photos.id, { onDelete: "set null" }),
    buzzPattern: buzzPattern("buzz_pattern"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("messages_couple_created_idx").on(t.coupleId, t.createdAt)],
);

/* ───────────── Fotos y recuerdos ───────────── */

/** Una foto privada de la pareja. El archivo vive en el almacenamiento (Blob o disco local). */
export const photos = pgTable(
  "photos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    coupleId: uuid("couple_id")
      .notNull()
      .references(() => couples.id, { onDelete: "cascade" }),
    uploaderId: uuid("uploader_id")
      .notNull()
      .references(() => users.id),
    storageKey: text("storage_key").notNull().unique(),
    contentType: text("content_type").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("photos_couple_idx").on(t.coupleId, t.createdAt)],
);

export const memories = pgTable(
  "memories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    coupleId: uuid("couple_id")
      .notNull()
      .references(() => couples.id, { onDelete: "cascade" }),
    authorId: uuid("author_id").references(() => users.id), // null = hito automático
    kind: memoryKind("kind").notNull().default("photo"),
    title: text("title").notNull(),
    note: text("note"),
    photoIds: uuid("photo_ids")
      .array()
      .notNull()
      .default(sql`'{}'::uuid[]`),
    /** Clave de los hitos automáticos ("streak-7", "level-2"): evita crearlos dos veces. */
    milestoneKey: text("milestone_key"),
    occurredOn: date("occurred_on").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("memories_couple_day_idx").on(t.coupleId, t.occurredOn),
    uniqueIndex("memories_milestone_unique")
      .on(t.coupleId, t.milestoneKey)
      .where(sql`${t.milestoneKey} is not null`),
  ],
);

/* ───────────── Registro de ciclo (dato de salud) ───────────── */

export const cycleConsents = pgTable("cycle_consents", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  acceptedAt: timestamp("accepted_at", { withTimezone: true }).notNull(),
  suggestCareMode: boolean("suggest_care_mode").notNull().default(false),
  /** Fecha del período previsto para el que ya se mandó el recordatorio (evita repetirlo). */
  lastReminderFor: date("last_reminder_for"),
});

/** `encryptedPayload` se cifra en la app (AES-GCM) antes de guardar. Al desactivar se borran las filas. */
export const cycleEntries = pgTable(
  "cycle_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    encryptedPayload: text("encrypted_payload").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("cycle_entries_user_idx").on(t.userId)],
);

/* ───────────── Modo yo ───────────── */

export const breakupJourneys = pgTable("breakup_journeys", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  coupleId: uuid("couple_id")
    .notNull()
    .references(() => couples.id),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  /** Cuándo vio el aviso de cierre quien no cerró (null = aún no lo ve). */
  noticeSeenAt: timestamp("notice_seen_at", { withTimezone: true }),
  // día actual y fase (1-4) se calculan a partir de startedAt
});

export const breakupCheckins = pgTable(
  "breakup_checkins",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    day: date("day").notNull(),
    mood: moodLevel("mood").notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.day] })],
);

export const journalEntries = pgTable(
  "journal_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    dayNumber: smallint("day_number").notNull(),
    mood: moodLevel("mood"),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("journal_user_idx").on(t.userId, t.createdAt)],
);

/** Si ambos proponen volver, la cápsula se reabre. */
export const reconciliationProposals = pgTable(
  "reconciliation_proposals",
  {
    coupleId: uuid("couple_id")
      .notNull()
      .references(() => couples.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.coupleId, t.userId] })],
);

export const coachMessages = pgTable(
  "coach_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: coachRole("role").notNull(),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("coach_user_idx").on(t.userId, t.createdAt)],
);

/* ───────────── Relaciones ───────────── */

export const usersRelations = relations(users, ({ one, many }) => ({
  settings: one(userSettings, { fields: [users.id], references: [userSettings.userId] }),
  memberships: many(coupleMembers),
}));

export const couplesRelations = relations(couples, ({ one, many }) => ({
  members: many(coupleMembers),
  pet: one(pets, { fields: [couples.id], references: [pets.coupleId] }),
  memories: many(memories),
  subscriptions: many(subscriptions),
}));

export const coupleMembersRelations = relations(coupleMembers, ({ one }) => ({
  couple: one(couples, { fields: [coupleMembers.coupleId], references: [couples.id] }),
  user: one(users, { fields: [coupleMembers.userId], references: [users.id] }),
}));
