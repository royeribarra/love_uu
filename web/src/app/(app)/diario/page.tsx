import type { Metadata } from "next";
import { MODO_YO_CSS, ModoYoShell } from "@/components/ModoYo";
import { ModoYoNav } from "@/components/ModoYoNav";
import { getDb } from "@/db";
import { MOODS } from "@/lib/mood";
import { listJournal, modoYoDay } from "@/lib/modoyo";
import { requireModoYo } from "@/lib/session";
import DiarioClient from "./DiarioClient";

export const metadata: Metadata = { title: "Mi diario · Love uu" };

export default async function Page() {
  const state = await requireModoYo();
  const entries = await listJournal(await getDb(), state.user.id);
  return (
    <>
      <style>{MODO_YO_CSS}</style>
      <ModoYoShell>
        <div>
          <h1 className="h1">Mi diario</h1>
          <p style={{ margin: "6px 0 0", fontSize: "14px", color: "#5F6A6D" }}>
            Solo tú lo lees. Nunca se comparte.
          </p>
        </div>
        <DiarioClient
          today={Math.min(modoYoDay(state.journey.startedAt), 999)}
          entries={entries.map((e) => ({
            id: e.id,
            dayNumber: e.dayNumber,
            mood: e.mood ? MOODS[e.mood] : null,
            body: e.body,
          }))}
        />
        <ModoYoNav active="/diario" />
      </ModoYoShell>
    </>
  );
}
