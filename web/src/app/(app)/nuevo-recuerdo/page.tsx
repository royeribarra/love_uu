import type { Metadata } from "next";
import { moderationEnabled } from "@/lib/moderation";
import { todayLima } from "@/lib/dates";
import { requireReady } from "@/lib/session";
import NuevoRecuerdoClient from "./NuevoRecuerdoClient";

export const metadata: Metadata = { title: "Nuevo recuerdo · Love uu" };

export default async function Page() {
  await requireReady();
  return <NuevoRecuerdoClient today={todayLima()} reviewed={moderationEnabled()} />;
}
