import { and, eq, isNull, ne } from "drizzle-orm";
import type { Db } from "@/db/types";
import { coupleMembers, coupleProposals, couples, pets, users } from "@/db/schema";

/**
 * Propuestas de la pareja: cambiar la fecha de inicio o el nombre de la mascota. Solo cambian
 * cuando la otra persona acepta. Cada persona tiene como máximo una propuesta abierta por tipo.
 */
export type ProposalKind = "started_on" | "pet_name";
export const MAX_PET_NAME = 20;

export type Proposals = {
  /** Lo que propuse yo y todavía no responde mi pareja. */
  mine: Partial<Record<ProposalKind, string>>;
  /** Lo que propuso mi pareja y me toca responder. */
  theirs: Partial<Record<ProposalKind, { value: string; at: string }>>;
};

export async function getProposals(db: Db, coupleId: string, userId: string): Promise<Proposals> {
  const rows = await db
    .select()
    .from(coupleProposals)
    .where(eq(coupleProposals.coupleId, coupleId));
  const out: Proposals = { mine: {}, theirs: {} };
  for (const r of rows) {
    if (r.userId === userId) out.mine[r.kind] = r.value;
    else out.theirs[r.kind] = { value: r.value, at: r.createdAt.toISOString() };
  }
  return out;
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Valida y normaliza el valor propuesto. null si no sirve. */
async function clean(
  db: Db,
  coupleId: string,
  kind: ProposalKind,
  raw: string,
  today: string,
): Promise<string | null> {
  if (kind === "pet_name") {
    const name = raw.trim().replace(/\s+/g, " ").slice(0, MAX_PET_NAME);
    return name || null;
  }
  const d = raw.trim();
  if (!DATE.test(d) || Number.isNaN(Date.parse(d)) || d > today) return null;
  // No puede ser antes de que naciera alguno de los dos.
  const births = await db
    .select({ b: users.birthDate })
    .from(coupleMembers)
    .innerJoin(users, eq(users.id, coupleMembers.userId))
    .where(and(eq(coupleMembers.coupleId, coupleId), isNull(coupleMembers.leftAt)));
  if (births.some((r) => r.b && d < r.b)) return null;
  return d;
}

async function currentValue(db: Db, coupleId: string, kind: ProposalKind): Promise<string | null> {
  if (kind === "pet_name") {
    const [p] = await db.select({ v: pets.name }).from(pets).where(eq(pets.coupleId, coupleId));
    return p?.v ?? null;
  }
  const [c] = await db
    .select({ v: couples.startedOn })
    .from(couples)
    .where(eq(couples.id, coupleId));
  return c?.v ?? null;
}

export type ProposeResult = { ok: true; value: string } | { ok: false; reason: "invalid" | "same" };

export async function propose(
  db: Db,
  input: { coupleId: string; userId: string; kind: ProposalKind; value: string; today: string },
): Promise<ProposeResult> {
  const value = await clean(db, input.coupleId, input.kind, input.value, input.today);
  if (!value) return { ok: false, reason: "invalid" };
  if (value === (await currentValue(db, input.coupleId, input.kind))) {
    return { ok: false, reason: "same" };
  }
  await db
    .insert(coupleProposals)
    .values({ coupleId: input.coupleId, userId: input.userId, kind: input.kind, value })
    .onConflictDoUpdate({
      target: [coupleProposals.coupleId, coupleProposals.userId, coupleProposals.kind],
      set: { value, createdAt: new Date() },
    });
  return { ok: true, value };
}

export async function cancelProposal(
  db: Db,
  input: { coupleId: string; userId: string; kind: ProposalKind },
): Promise<void> {
  await db
    .delete(coupleProposals)
    .where(
      and(
        eq(coupleProposals.coupleId, input.coupleId),
        eq(coupleProposals.userId, input.userId),
        eq(coupleProposals.kind, input.kind),
      ),
    );
}

export type AnswerProposalResult =
  | { ok: true; accepted: boolean; value: string; proposerId: string }
  | { ok: false; reason: "none" | "changed" };

/**
 * Responde la propuesta de la pareja. `seen` es el valor que la persona tenía en pantalla: si la
 * pareja lo cambió mientras tanto, no se aplica nada (se acepta solo lo que se vio).
 * Al aceptar se cambia el dato y se cierran las propuestas de ese tipo de los dos.
 */
export async function answerProposal(
  db: Db,
  input: { coupleId: string; userId: string; kind: ProposalKind; accept: boolean; seen: string },
): Promise<AnswerProposalResult> {
  const { coupleId, userId, kind } = input;
  const [p] = await db
    .select()
    .from(coupleProposals)
    .where(
      and(
        eq(coupleProposals.coupleId, coupleId),
        ne(coupleProposals.userId, userId),
        eq(coupleProposals.kind, kind),
      ),
    )
    .limit(1);
  if (!p) return { ok: false, reason: "none" };
  if (p.value !== input.seen) return { ok: false, reason: "changed" };
  if (input.accept) {
    if (kind === "pet_name") {
      await db.update(pets).set({ name: p.value }).where(eq(pets.coupleId, coupleId));
    } else {
      await db.update(couples).set({ startedOn: p.value }).where(eq(couples.id, coupleId));
    }
    await db
      .delete(coupleProposals)
      .where(and(eq(coupleProposals.coupleId, coupleId), eq(coupleProposals.kind, kind)));
  } else {
    await db.delete(coupleProposals).where(eq(coupleProposals.id, p.id));
  }
  return { ok: true, accepted: input.accept, value: p.value, proposerId: p.userId };
}
