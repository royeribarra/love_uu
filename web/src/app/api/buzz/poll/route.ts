import { auth } from "@/auth";
import { getDb } from "@/db";
import { buzzesSince } from "@/lib/buzz";
import { getFlowState } from "@/lib/couple";

/**
 * Zumbidos nuevos de mi pareja. Sin `since` solo devuelve la hora del servidor,
 * para que el cliente empiece a escuchar desde ahora y no repita los viejos.
 */
export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "no-session" }, { status: 401 });

  const now = new Date();
  const raw = new URL(req.url).searchParams.get("since");
  const since = raw ? new Date(raw) : null;
  if (!since || Number.isNaN(since.getTime()))
    return Response.json({ now: now.toISOString(), buzzes: [] });

  const db = await getDb();
  const state = await getFlowState(db, session.user.id);
  if (!state?.couple || state.couple.status !== "active") {
    return Response.json({ now: now.toISOString(), buzzes: [] });
  }
  const rows = await buzzesSince(db, state.couple.id, state.user.id, since);
  return Response.json({
    now: now.toISOString(),
    buzzes: rows.map((r) => ({ id: r.id, pattern: r.pattern, at: r.at.toISOString() })),
  });
}
