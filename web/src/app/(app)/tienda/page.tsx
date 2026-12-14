import type { Metadata } from "next";
import { getDb } from "@/db";
import { creditBalance, getPlus, grantMonthlyGift, latestPayments } from "@/lib/payments";
import { requireSpace } from "@/lib/session";
import TiendaClient from "./TiendaClient";
import { getMyFeatureRequests } from "@/lib/proximamente";

export const metadata: Metadata = { title: "Membresía y créditos · Love uu" };

export default async function Page() {
  const state = await requireSpace(); // comprar se abre cuando estén los dos (/tienda/pagar)
  const db = await getDb();
  const coupleId = state.couple!.id;
  await grantMonthlyGift(db, coupleId); // si tienen Plus y este mes aún no se regaló
  const [plus, balance, recent] = await Promise.all([
    getPlus(db, coupleId),
    creditBalance(db, coupleId),
    latestPayments(db, coupleId, 5),
  ]);
  return (
    <TiendaClient
      requested={await getMyFeatureRequests(db, state.user.id)}
      plusUntil={plus.until ? plus.until.toISOString() : null}
      balance={balance}
      pending={recent.filter((p) => p.status === "pending").length}
      petName={state.pet?.name ?? "su mascota"}
    />
  );
}
