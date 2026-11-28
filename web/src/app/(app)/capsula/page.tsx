import type { Metadata } from "next";
import { Back, MODO_YO_CSS, ModoYoShell } from "@/components/ModoYo";
import { getDb } from "@/db";
import { capsuleCounts, hasProposed } from "@/lib/closing";
import { capsuleDaysLeft, modoYoDay } from "@/lib/modoyo";
import { requireModoYo } from "@/lib/session";
import { firstName } from "@/lib/ui";
import CapsulaClient from "./CapsulaClient";

export const metadata: Metadata = { title: "Cápsula de recuerdos · Love uu" };

export default async function Page() {
  const state = await requireModoYo();
  const db = await getDb();
  const [counts, proposed] = await Promise.all([
    capsuleCounts(db, state.couple!.id),
    hasProposed(db, state.couple!.id, state.user.id),
  ]);
  return (
    <ModoYoShell gap={14} pad="28px 20px 24px">
      <style>{MODO_YO_CSS}</style>
      <Back href="/modo-yo">Modo yo</Back>
      <CapsulaClient
        daysLeft={capsuleDaysLeft(modoYoDay(state.journey.startedAt))}
        photos={counts.photos}
        answers={counts.answers}
        partner={firstName(state.partner?.name)}
        initialProposed={proposed}
        canReturn={!!state.partner}
        support={process.env.SUPPORT_EMAIL ?? null}
      />
    </ModoYoShell>
  );
}
