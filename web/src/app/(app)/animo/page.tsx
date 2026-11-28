import type { Metadata } from "next";
import { getDb } from "@/db";
import { todayLima } from "@/lib/dates";
import { getMyMood, type Mood } from "@/lib/mood";
import { requireReady } from "@/lib/session";
import { cryptoEnabled } from "@/lib/crypto";
import { getConsent, shouldSuggestCare } from "@/lib/cycle";
import { getSettings } from "@/lib/settings";
import { firstName } from "@/lib/ui";
import AnimoClient from "./AnimoClient";

export const metadata: Metadata = { title: "Ánimo y cuidados · Love uu" };

export default async function Page() {
  const state = await requireReady();
  const db = await getDb();
  const today = todayLima();
  const cycleAvailable = cryptoEnabled();
  const [mood, settings, consent, suggestCare] = await Promise.all([
    getMyMood(db, state.user.id, today),
    getSettings(db, state.user.id),
    cycleAvailable ? getConsent(db, state.user.id) : null,
    cycleAvailable ? shouldSuggestCare(db, state.user.id, today) : false,
  ]);
  return (
    <AnimoClient
      me={firstName(state.user.name, "Tú")}
      partner={firstName(state.partner?.name)}
      species={state.pet?.species ?? "dog"}
      petName={state.pet?.name ?? "Tu mascota"}
      initial={{
        mood: (mood?.mood ?? null) as Mood | null,
        note: mood?.privateNote ?? "",
        needsCare: mood?.needsCare ?? false,
      }}
      shares={{ mood: settings.shareMood, care: settings.shareCareMode }}
      cycle={{ available: cycleAvailable, on: !!consent, suggest: suggestCare }}
    />
  );
}
