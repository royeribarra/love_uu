import type { Metadata } from "next";
import { getDb } from "@/db";
import { getAvisos } from "@/lib/avisos";
import { todayLima } from "@/lib/dates";
import { requireSpace } from "@/lib/session";
import { firstName } from "@/lib/ui";
import NotificacionesClient from "./NotificacionesClient";

export const metadata: Metadata = { title: "Notificaciones · Love uu" };

export default async function Page() {
  const state = await requireSpace();
  const today = todayLima();
  const partnerId = state.partner?.id ?? null;
  const partner = firstName(state.partner?.name);
  const avisos = partnerId
    ? await getAvisos(await getDb(), {
        coupleId: state.couple!.id,
        userId: state.user.id,
        partnerId,
        partner,
        startedOn: state.couple!.startedOn,
        today,
      })
    : [];
  return (
    <NotificacionesClient
      avisos={avisos}
      ctx={{
        userId: state.user.id,
        partnerId: partnerId ?? "nadie",
        partner,
        startedOn: state.couple!.startedOn ?? today,
        petName: state.pet!.name,
        today,
      }}
    />
  );
}
