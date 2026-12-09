import type { Metadata } from "next";
import { requireReady } from "@/lib/session";
import { firstName } from "@/lib/ui";
import LenguajeClient from "./LenguajeClient";

export const metadata: Metadata = { title: "Lenguaje del amor · Love uu" };

export default async function Page() {
  const state = await requireReady();
  return <LenguajeClient partner={firstName(state.partner?.name)} userId={state.user.id} />;
}
