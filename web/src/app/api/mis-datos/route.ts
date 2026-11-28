import { auth } from "@/auth";
import { getDb } from "@/db";
import { buildUserExport } from "@/lib/export";

/** Descarga de TODO lo que Love uu guarda de la persona que lo pide (solo de ella). */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "no-session" }, { status: 401 });
  const data = await buildUserExport(await getDb(), session.user.id);
  if (!data) return Response.json({ error: "not-found" }, { status: 404 });

  const day = new Date().toISOString().slice(0, 10);
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="mis-datos-loveuu-${day}.json"`,
      // Son datos personales: que no se guarden en cachés compartidas.
      "Cache-Control": "private, no-store",
    },
  });
}
