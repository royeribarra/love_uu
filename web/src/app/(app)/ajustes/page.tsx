import type { Metadata } from "next";
import { getDb } from "@/db";
import { fullDateEs } from "@/lib/dates";
import { getPlus } from "@/lib/payments";
import { vapidPublicKey } from "@/lib/push";
import { cryptoEnabled } from "@/lib/crypto";
import { getConsent } from "@/lib/cycle";
import { requireAccount } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { firstName } from "@/lib/ui";
import AjustesClient from "./AjustesClient";

export const metadata: Metadata = { title: "Ajustes y privacidad · Love uu" };

export default async function Page() {
  const state = await requireAccount();
  const closed = state.couple?.status === "capsule"; // Modo yo
  const waiting = state.couple?.status === "pending";
  const db = await getDb();
  const [s, plus, consent] = await Promise.all([
    getSettings(db, state.user.id),
    state.couple ? getPlus(db, state.couple.id) : Promise.resolve({ active: false, until: null }),
    cryptoEnabled() ? getConsent(db, state.user.id) : null,
  ]);
  return (
    <AjustesClient
      partner={firstName(state.partner?.name)}
      vapidKey={vapidPublicKey}
      closed={closed}
      waiting={waiting}
      sex={state.user.sex}
      cycleOn={!!consent}
      plan={
        plus.until ? `Plus hasta el ${fullDateEs(plus.until.toISOString().slice(0, 10))}` : "Gratis"
      }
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
