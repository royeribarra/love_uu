import type { Metadata } from "next";
import { getDb } from "@/db";
import { getBuzzState } from "@/lib/buzz";
import { timeLima } from "@/lib/dates";
import { requireReady } from "@/lib/session";
import { getSettings, hourLabel } from "@/lib/settings";
import ZumbidoClient from "./ZumbidoClient";

export const metadata: Metadata = { title: "Zumbido · Love uu" };

export default async function Page() {
  const state = await requireReady();
  const db = await getDb();
  const { left, last } = await getBuzzState(db, state.couple!.id, state.user.id);
  const ps = state.partner ? await getSettings(db, state.partner.id) : null;
  const quiet =
    ps && ps.dndStart !== ps.dndEnd
      ? `de ${hourLabel(ps.dndStart)} a ${hourLabel(ps.dndEnd)}`
      : null;
  return (
    <ZumbidoClient
      partner={state.partner?.name.split(" ")[0] ?? "tu pareja"}
      species={state.pet?.species ?? "dog"}
      initialLeft={left}
      quiet={quiet}
      receives={ps?.receiveBuzz ?? true}
      last={last ? { pattern: last.pattern, time: timeLima(last.at) } : null}
    />
  );
}
