"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { signIn, signOut } from "@/auth";
import { getDb } from "@/db";
import {
  acceptRules,
  createCouple,
  createPet,
  joinCouple,
  normalizeCode,
  renewInvite,
  updateProfile,
  updateStartedOn,
} from "@/lib/couple";
import { ageOn, todayLima } from "@/lib/dates";
import { fakeAuthEnabled } from "@/lib/flags";
import { BUZZ_PATTERNS, BUZZ_PATTERN_IDS, sendBuzz, type SendBuzzResult } from "@/lib/buzz";
import { sendToPartner } from "@/lib/push";
import {
  redirectToNextStep,
  requireReady,
  requireState,
  requireUserId,
  safePath,
} from "@/lib/session";

const field = (fd: FormData, name: string) => String(fd.get(name) ?? "");

/* ───────────── Sesión ───────────── */

export async function signInWithGoogle(fd: FormData) {
  await signIn("google", { redirectTo: safePath(field(fd, "callbackUrl")) ?? "/continuar" });
}

/** Solo disponible con AUTH_FAKE=1 fuera de producción. */
export async function signInFake(fd: FormData) {
  if (!fakeAuthEnabled) redirect("/registro");
  const name = (field(fd, "quick") || field(fd, "name")).trim().slice(0, 40);
  if (!name) redirect("/registro");
  await signIn("fake", { name, redirectTo: safePath(field(fd, "callbackUrl")) ?? "/continuar" });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/registro?salio=1" }); // avisa a las demás pestañas
}

/* ───────────── Perfil ───────────── */

const dateStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const profileSchema = z.object({
  name: z.string().trim().min(1).max(40),
  birthDate: dateStr,
  startedOn: dateStr.optional(),
  sex: z.enum(["mujer", "hombre", "nd"]).optional(),
});

export async function saveProfile(fd: FormData) {
  const userId = await requireUserId();
  const next = safePath(field(fd, "next"));
  const back = (error: string) =>
    redirect(`/perfil?error=${error}${next ? `&next=${encodeURIComponent(next)}` : ""}`);

  const parsed = profileSchema.safeParse({
    name: field(fd, "name"),
    birthDate: field(fd, "birthDate"),
    startedOn: field(fd, "startedOn") || undefined,
    sex: field(fd, "sex") || undefined,
  });
  if (!parsed.success) return back("datos");

  const { name, birthDate, startedOn, sex } = parsed.data;
  const today = todayLima();
  if (Number.isNaN(Date.parse(birthDate)) || ageOn(birthDate, today) < 18) return back("edad");
  if (
    startedOn &&
    (Number.isNaN(Date.parse(startedOn)) || startedOn > today || startedOn < birthDate)
  ) {
    return back("fecha");
  }

  await updateProfile(await getDb(), userId, { name, birthDate, ...(sex ? { sex } : {}) });

  const state = await requireState();
  if (!state.couple && !next) {
    if (!startedOn) return back("fecha");
    await createCouple(await getDb(), userId, startedOn);
  } else if (
    state.couple &&
    startedOn &&
    state.couple.createdBy === userId &&
    state.couple.status === "pending"
  ) {
    await updateStartedOn(await getDb(), state.couple.id, startedOn);
  }
  if (next) redirect(next);
  return redirectToNextStep();
}

/* ───────────── Vinculación ───────────── */

export async function acceptRulesAction() {
  const state = await requireState();
  if (state.couple?.status === "pending")
    await acceptRules(await getDb(), state.user.id, state.couple.id);
  return redirectToNextStep();
}

export async function goToInvite(fd: FormData) {
  const code = normalizeCode(field(fd, "code"));
  if (code.length !== 6) redirect("/vinculacion?error=codigo");
  redirect(`/unirse/${code}`);
}

export async function joinInvite(fd: FormData) {
  const userId = await requireUserId();
  const code = normalizeCode(field(fd, "code"));
  const result = await joinCouple(await getDb(), userId, code);
  if (!result.ok) redirect(`/unirse/${code}?error=${result.reason}`);
  return redirectToNextStep();
}

export async function renewInviteAction() {
  const state = await requireState();
  if (state.couple) await renewInvite(await getDb(), state.couple.id);
  redirect("/esperando");
}

/* ───────────── Mascota ───────────── */

const petSchema = z.object({
  species: z.enum(["dog", "cat"]),
  name: z.string().trim().min(1).max(20),
});

export async function choosePet(fd: FormData) {
  const state = await requireState();
  // La elige quien llega primero: con el espacio activo o mientras espera a su pareja.
  const canChoose =
    state.couple?.status === "active" ||
    (state.couple?.status === "pending" && !!state.myRulesAcceptedAt);
  if (!state.couple || !canChoose) return redirectToNextStep();
  const parsed = petSchema.safeParse({ species: field(fd, "species"), name: field(fd, "name") });
  if (!parsed.success) redirect("/mascota?error=datos");
  await createPet(await getDb(), state.couple.id, parsed.data.species, parsed.data.name);
  return redirectToNextStep();
}

/* ───────────── Zumbidos ───────────── */

export async function sendBuzzAction(pattern: string): Promise<SendBuzzResult> {
  const parsed = z.enum(BUZZ_PATTERN_IDS).safeParse(pattern);
  if (!parsed.success) return { ok: false, reason: "no-partner" };
  const state = await requireReady();
  if (state.couple?.status !== "active") return { ok: false, reason: "no-partner" };
  const db = await getDb();
  const coupleId = state.couple.id;
  const result = await sendBuzz(db, { coupleId, senderId: state.user.id, pattern: parsed.data });
  if (result.ok) {
    const pattern = BUZZ_PATTERNS[parsed.data];
    // Con la app cerrada el zumbido llega como notificación; con la app abierta ya se avisa dentro.
    after(() =>
      sendToPartner(db, coupleId, state.user.id, {
        title: state.user.name.trim().split(/\s+/)[0] || "Tu pareja",
        body: `Te envió «${pattern.name}»`,
        url: "/zumbido",
        tag: "zumbido",
        vibrate: [...pattern.vibrate],
        skipIfVisible: true,
      }),
    );
  }
  return result;
}
