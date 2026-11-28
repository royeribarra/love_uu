import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getDb } from "@/db";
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

/** Para pantallas de la app: exige haber terminado el onboarding. */
export async function requireReady(): Promise<FlowState> {
  const state = await requireState();
  const want = nextPath(state);
  if (["/perfil", "/vinculacion", "/esperando", "/mascota"].includes(want)) redirect(want);
  return state;
}

/** Tras una acción: manda directo al paso que toca (sin pasar por /continuar). */
export async function redirectToNextStep(): Promise<never> {
  const state = await getFlowState(await getDb(), await requireUserId());
  redirect(state ? nextPath(state) : "/registro");
}
