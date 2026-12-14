import type { Metadata } from "next";
import { getDb } from "@/db";
import { todayLima } from "@/lib/dates";
import { getMyMood, type Mood } from "@/lib/mood";
import { requireSpace } from "@/lib/session";
import { cryptoEnabled } from "@/lib/crypto";
import { getConsent, shouldSuggestCare } from "@/lib/cycle";
import { getSettings } from "@/lib/settings";
import { getAboutMe } from "@/lib/conoceme";
import { getLoveLanguage } from "@/lib/lenguaje";
import { avatarVersion } from "@/lib/avatar";
import { firstName } from "@/lib/ui";
import AnimoClient from "./AnimoClient";

export const metadata: Metadata = { title: "Yo · Love uu" };

export default async function Page() {
  const state = await requireSpace();
  const db = await getDb();
  const today = todayLima();
  const cycleAvailable = cryptoEnabled();
  const [mood, settings, consent, suggestCare, aboutMe, lenguaje] = await Promise.all([
    getMyMood(db, state.user.id, today),
    getSettings(db, state.user.id),
    cycleAvailable ? getConsent(db, state.user.id) : null,
    cycleAvailable ? shouldSuggestCare(db, state.user.id, today) : false,
    getAboutMe(db, state.user.id),
    getLoveLanguage(db, state.user.id),
  ]);
  return (
    <AnimoClient
      me={firstName(state.user.name, "Tú")}
      userId={state.user.id}
      partner={firstName(state.partner?.name)}
      species={state.pet?.species ?? "dog"}
      petName={state.pet?.name ?? "Tu mascota"}
      initial={{
        mood: (mood?.mood ?? null) as Mood | null,
        needsCare: mood?.needsCare ?? false,
      }}
      shares={{ mood: settings.shareMood, care: settings.shareCareMode }}
      cycle={{ available: cycleAvailable, on: !!consent, suggest: suggestCare }}
      sex={state.user.sex}
      aboutMe={aboutMe}
      lenguaje={lenguaje?.top ?? null}
      avatar={avatarVersion(state.user)}
    />
  );
}
