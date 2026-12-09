import type { Metadata } from "next";
import { getDb } from "@/db";
import { todayLima, weekStart } from "@/lib/dates";
import { getPlansView } from "@/lib/plans";
import { requireReady } from "@/lib/session";
import { firstName } from "@/lib/ui";
import CoincidenciasClient from "./CoincidenciasClient";

export const metadata: Metadata = { title: "Planes de esta semana · Love uu" };

export default async function Page() {
  const state = await requireReady();
  const view = await getPlansView(await getDb(), {
    coupleId: state.couple!.id,
    userId: state.user.id,
    partnerId: state.partner?.id ?? null,
    week: weekStart(todayLima()),
  });
  return (
    <CoincidenciasClient
      view={view}
      partner={firstName(state.partner?.name)}
      species={state.pet?.species ?? "dog"}
    />
  );
}
