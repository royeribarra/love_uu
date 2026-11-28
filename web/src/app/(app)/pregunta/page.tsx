import type { Metadata } from "next";
import { getDb } from "@/db";
import { longDateEs, todayLima, weekStart } from "@/lib/dates";
import { getPlansView } from "@/lib/plans";
import { currentStreak, getQuestionView } from "@/lib/question";
import { requireReady } from "@/lib/session";
import { firstName } from "@/lib/ui";
import PreguntaClient from "./PreguntaClient";

export const metadata: Metadata = { title: "Pregunta del día · Love uu" };

export default async function Page() {
  const state = await requireReady();
  const db = await getDb();
  const today = todayLima();
  const coupleId = state.couple!.id;
  const partnerId = state.partner?.id ?? null;
  const [view, plans] = await Promise.all([
    getQuestionView(db, { coupleId, userId: state.user.id, partnerId, today }),
    getPlansView(db, { coupleId, userId: state.user.id, partnerId, week: weekStart(today) }),
  ]);
  const pet = state.pet!;
  return (
    <PreguntaClient
      key={view.coupleQuestionId}
      view={view}
      dateLabel={longDateEs(today)}
      partner={firstName(state.partner?.name)}
      pet={{ name: pet.name, species: pet.species, level: pet.level }}
      streak={currentStreak(pet, today)}
      plans={{
        matches: plans.matches,
        answered: Object.keys(plans.mine).length,
        total: plans.cards.length,
      }}
    />
  );
}
