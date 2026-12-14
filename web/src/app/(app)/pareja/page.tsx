import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { addMonths, daysBetween, dayMonthEs, todayLima } from "@/lib/dates";
import { requireReady } from "@/lib/session";
import { firstName, plural } from "@/lib/ui";
import { getAboutMe } from "@/lib/conoceme";
import ParejaClient from "./ParejaClient";

export const metadata: Metadata = { title: "Conoce a tu pareja · Love uu" };

/** Próximo cumpleaños: "Cumple el 14 de diciembre · 🎂 en 6 días". */
function birthdayLine(birthDate: string | null, today: string): string | null {
  if (!birthDate) return null;
  const year = Number(today.slice(0, 4));
  let next = `${year}${birthDate.slice(4)}`;
  if (next < today) next = addMonths(next, 12);
  const days = daysBetween(today, next);
  const when = days === 0 ? "🎂 ¡es hoy!" : `🎂 en ${plural(days, "día", "días")}`;
  return `Cumple el ${dayMonthEs(birthDate)} · ${when}`;
}

export default async function Page() {
  const state = await requireReady();
  const partner = state.partner!;
  const db = await getDb();
  const birth =
    (
      await db
        .select({ birthDate: users.birthDate })
        .from(users)
        .where(eq(users.id, partner.id))
        .limit(1)
    )[0]?.birthDate ?? null;
  return (
    <ParejaClient
      partner={firstName(partner.name)}
      partnerId={partner.id}
      birthday={birthdayLine(birth, todayLima())}
      answers={await getAboutMe(db, partner.id)}
    />
  );
}
