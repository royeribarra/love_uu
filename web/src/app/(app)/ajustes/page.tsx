import type { Metadata } from "next";
import { getDb } from "@/db";
import { vapidPublicKey } from "@/lib/push";
import { requireReady } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { firstName } from "@/lib/ui";
import AjustesClient from "./AjustesClient";

export const metadata: Metadata = { title: "Ajustes y privacidad · Love uu" };

export default async function Page() {
  const state = await requireReady();
  const s = await getSettings(await getDb(), state.user.id);
  return (
    <AjustesClient
      partner={firstName(state.partner?.name)}
      vapidKey={vapidPublicKey}
      initial={{
        questionTime: s.questionTime.slice(0, 5),
        receiveBuzz: s.receiveBuzz,
        dndStart: s.dndStart.slice(0, 5),
        dndEnd: s.dndEnd.slice(0, 5),
        shareMood: s.shareMood,
        shareCareMode: s.shareCareMode,
      }}
    />
  );
}
