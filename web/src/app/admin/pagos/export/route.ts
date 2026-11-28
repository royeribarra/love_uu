import { getDb } from "@/db";
import { isAdminEmail } from "@/lib/admin";
import { getFlowState } from "@/lib/couple";
import { listPaymentsForAdmin, paymentsToCsv } from "@/lib/payments";
import { auth } from "@/auth";

/** Excel de todos los pagos. Solo para administradores (404 para los demás). */
export async function GET() {
  const session = await auth();
  const db = await getDb();
  const state = session?.user?.id ? await getFlowState(db, session.user.id) : null;
  if (!state || !isAdminEmail(state.user.email))
    return new Response("No encontrada", { status: 404 });

  const csv = paymentsToCsv(await listPaymentsForAdmin(db, { limit: 5000 }));
  const day = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pagos-loveuu-${day}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
