import type { Metadata } from "next";
import { getDb } from "@/db";
import { listChat } from "@/lib/chat";
import { todayLima } from "@/lib/dates";
import { getPartnerMood } from "@/lib/mood";
import { requireReady } from "@/lib/session";
import { firstName } from "@/lib/ui";
import ChatClient from "./ChatClient";

export const metadata: Metadata = { title: "Chat · Love uu" };

export default async function Page() {
  const state = await requireReady();
  const db = await getDb();
  const [items, mood] = await Promise.all([
    listChat(db, { coupleId: state.couple!.id, userId: state.user.id }),
    state.partner ? getPartnerMood(db, state.partner.id, todayLima()) : null,
  ]);
  const status = mood?.needsCare
    ? "Necesita cuidados hoy"
    : mood?.mood
      ? `Hoy: ${mood.mood}`
      : null;
  return <ChatClient initial={items} partner={firstName(state.partner?.name)} status={status} />;
}
