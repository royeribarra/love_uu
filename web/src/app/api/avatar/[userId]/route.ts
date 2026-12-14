import { auth } from "@/auth";
import { getDb } from "@/db";
import { getAvatarForViewer } from "@/lib/avatar";
import { getStorage } from "@/lib/storage";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Sirve la foto de perfil. Solo la ven la persona y su pareja; para todo lo demás responde 404
 * (no 403) para no revelar quién tiene foto.
 */
export async function GET(req: Request, ctx: RouteContext<"/api/avatar/[userId]">) {
  const { userId } = await ctx.params;
  const session = await auth();
  if (!session?.user?.id || !UUID.test(userId)) return new Response("No encontrada", { status: 404 });
  const avatar = await getAvatarForViewer(await getDb(), session.user.id, userId);
  if (!avatar) return new Response("No encontrada", { status: 404 });
  const etag = `"${avatar.key.split("/")[1]}"`;
  const headers = {
    "Content-Type": avatar.type,
    "X-Content-Type-Options": "nosniff",
    // Se revalida siempre: si el espacio se cierra o la cambia, se nota de inmediato.
    "Cache-Control": "private, no-cache",
    ETag: etag,
  };
  if (req.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers });
  const stream = await getStorage().get(avatar.key);
  if (!stream) return new Response("No encontrada", { status: 404 });
  return new Response(stream, { headers });
}
