import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { getDb } from "@/db";
import { isAdminEmail } from "@/lib/admin";
import { ensureJourney } from "@/lib/closing";
import { getFlowState, nextPath, type FlowState } from "@/lib/couple";

/** Acepta solo rutas internas ("/inicio"), nunca "//otro.sitio" ni URLs completas. */
export function safePath(p: string | null | undefined): string | null {
  if (!p || !p.startsWith("/") || p.startsWith("//") || p.includes("\\")) return null;
  return p;
}

export async function requireUserId(): Promise<string> {
  const session = await auth();
  if (!session?.user?.id) redirect("/registro");
  return session.user.id;
}

export const requireState = cache(async (): Promise<FlowState> => {
  const state = await getFlowState(await getDb(), await requireUserId());
  if (!state) redirect("/registro");
  return state;
});

/** Solo deja pasar si esta pantalla es el paso que le toca; si no, lo manda al que corresponde. */
export async function requireStep(path: string): Promise<FlowState> {
  const state = await requireState();
  const want = nextPath(state);
  if (want !== path) redirect(want);
  return state;
}

/** Para las pantallas de a dos: exige un espacio ACTIVO (con mascota). */
export async function requireReady(): Promise<FlowState> {
  const state = await requireState();
  const want = nextPath(state);
  if (want !== "/inicio") redirect(want); // onboarding pendiente o espacio cerrado
  // Aún sin pareja: esta pantalla se abre cuando se una.
  if (state.couple?.status !== "active") redirect("/esperando?bloqueado=1");
  return state;
}
/** Inicio, ánimo y tienda: con el espacio activo o mientras se espera a la pareja. */
export async function requireSpace(): Promise<FlowState> {
  const state = await requireState();
  const want = nextPath(state);
  if (want !== "/inicio") redirect(want);
  return state;
}
/** Pantalla de invitación: espacio pendiente y habiendo aceptado las reglas. */
export async function requireWaiting(): Promise<FlowState> {
  const state = await requireState();
  if (state.couple?.status !== "pending" || !state.myRulesAcceptedAt) redirect(nextPath(state));
  return state;
}
/** Para cuenta y ajustes: basta con haber terminado el onboarding, aunque el espacio esté cerrado. */
export async function requireAccount(): Promise<FlowState> {
  const state = await requireState();
  const want = nextPath(state);
  if (["/perfil", "/vinculacion", "/esperando", "/mascota"].includes(want)) redirect(want);
  return state;
}

type InModoYo = FlowState & { journey: NonNullable<FlowState["journey"]> };

/** Para Modo yo: solo con el espacio cerrado (cápsula) y habiendo visto el aviso de cierre. */
export async function requireModoYo(): Promise<InModoYo> {
  const state = await requireAccount();
  const { couple, journey, user } = state;
  if (!couple || couple.status !== "capsule") redirect(nextPath(state));
  if (!journey) {
    // No debería pasar; si pasa, se crea el recorrido para no dejar a la persona atrapada.
    await ensureJourney(await getDb(), user.id, couple.id, couple.closedAt ?? new Date());
    redirect("/modo-yo");
  }
  if (!journey.noticeSeenAt) redirect("/aviso-cierre");
  return { ...state, journey } as InModoYo;
}

/** Para el aviso de cierre: cápsula con recorrido, haya o no visto el aviso. */
export async function requireClosedNotice(): Promise<InModoYo> {
  const state = await requireAccount();
  const { couple, journey } = state;
  if (!couple || couple.status !== "capsule" || !journey) redirect(nextPath(state));
  return { ...state, journey } as InModoYo;
}

/** Tras una acción: manda directo al paso que toca (sin pasar por /continuar). */
export async function redirectToNextStep(): Promise<never> {
  const state = await getFlowState(await getDb(), await requireUserId());
  redirect(state ? nextPath(state) : "/registro");
}

/** Solo para quien está en ADMIN_EMAILS. Para todos los demás la página "no existe". */
export async function requireAdmin(): Promise<FlowState> {
  const state = await requireState();
  if (!isAdminEmail(state.user.email)) notFound();
  return state;
}
