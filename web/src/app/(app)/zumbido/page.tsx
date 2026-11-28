import type { Metadata } from "next";
import { getDb } from "@/db";
import { getBuzzState } from "@/lib/buzz";
import { timeLima } from "@/lib/dates";
import { requireReady } from "@/lib/session";
import ZumbidoClient from "./ZumbidoClient";

export const metadata: Metadata = { title: "Zumbido · Love uu" };

export default async function Page() {
  const state = await requireReady();
  const { left, last } = await getBuzzState(await getDb(), state.couple!.id, state.user.id);
  return (
    <ZumbidoClient
      partner={state.partner?.name.split(" ")[0] ?? "tu pareja"}
      species={state.pet?.species ?? "dog"}
      initialLeft={left}
      last={last ? { pattern: last.pattern, time: timeLima(last.at) } : null}
    />
  );
}
