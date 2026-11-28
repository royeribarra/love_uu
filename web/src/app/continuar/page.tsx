import { redirectToNextStep } from "@/lib/session";

/** Lleva a la persona al paso que le toca (tras el login o al abrir la app). */
export default async function Continuar() {
  return redirectToNextStep();
}
