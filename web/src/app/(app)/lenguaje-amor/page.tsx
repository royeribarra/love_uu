import type { Metadata } from "next";
import { getDb } from "@/db";
import { getLoveLanguage } from "@/lib/lenguaje";
import { requireReady } from "@/lib/session";
import { firstName } from "@/lib/ui";
import LenguajeClient from "./LenguajeClient";

export const metadata: Metadata = { title: "Lenguaje del amor · Love uu" };

export default async function Page() {
  const state = await requireReady();
  const initial = await getLoveLanguage(await getDb(), state.user.id);
  return <LenguajeClient partner={firstName(state.partner?.name)} initial={initial} />;
}
