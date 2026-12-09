import type { Metadata } from "next";
import { getDb } from "@/db";
import { addDays, todayLima, weekStart } from "@/lib/dates";
import { getPlansView } from "@/lib/plans";
import { requireReady } from "@/lib/session";
import { firstName } from "@/lib/ui";
import PlanesClient from "./PlanesClient";

export const metadata: Metadata = { title: "Nuestros planes · Love uu" };

export default async function Page() {
  const state = await requireReady();
  const today = todayLima();
  const view = await getPlansView(await getDb(), {
    coupleId: state.couple!.id,
    userId: state.user.id,
    partnerId: state.partner?.id ?? null,
    week: weekStart(today),
  });
  // Sábado de esta semana (o el de la próxima si ya pasó): fecha sugerida para agendar.
  const saturday = addDays(weekStart(today), 5);
  return (
    <PlanesClient
      view={view}
      partner={firstName(state.partner?.name)}
      coupleId={state.couple!.id}
      today={today}
      suggested={saturday >= today ? saturday : addDays(saturday, 7)}
    />
  );
}
