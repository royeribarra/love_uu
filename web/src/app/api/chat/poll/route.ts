import { auth } from "@/auth";
import { getDb } from "@/db";
import { listChat } from "@/lib/chat";
import { getFlowState } from "@/lib/couple";

/** Mensajes y zumbidos nuevos del chat de mi pareja, después de `after`. */
export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "no-session" }, { status: 401 });
  const db = await getDb();
  const state = await getFlowState(db, session.user.id);
  if (!state?.couple || state.couple.status !== "active") return Response.json({ items: [] });

  const raw = new URL(req.url).searchParams.get("after");
  const after = raw ? new Date(raw) : undefined;
  if (after && Number.isNaN(after.getTime())) return Response.json({ items: [] });
  const items = await listChat(db, { coupleId: state.couple.id, userId: state.user.id, after });
  return Response.json({ items });
}
