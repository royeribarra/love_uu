import { auth } from "@/auth";
import { getDb } from "@/db";
import { getPhotoForUser } from "@/lib/photos";
import { getStorage } from "@/lib/storage";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Sirve una foto privada. Solo la ven las dos personas del espacio activo; para todo lo demás
 * responde 404 (no 403) para no revelar qué ids existen.
 */
export async function GET(req: Request, ctx: RouteContext<"/api/fotos/[id]">) {
  const { id } = await ctx.params;
  const session = await auth();
  if (!session?.user?.id || !UUID.test(id)) return new Response("No encontrada", { status: 404 });

  const photo = await getPhotoForUser(await getDb(), id, session.user.id);
  if (!photo) return new Response("No encontrada", { status: 404 });

  // El contenido de una foto no cambia nunca, así que el id sirve de ETag.
  const etag = `"${photo.id}"`;
  const headers = {
    "Content-Type": photo.contentType,
    "X-Content-Type-Options": "nosniff",
    // Se revalida en cada visita: si el espacio se cierra, la foto deja de verse de inmediato.
    "Cache-Control": "private, no-cache",
    ETag: etag,
  };
  if (req.headers.get("if-none-match") === etag)
    return new Response(null, { status: 304, headers });

  const stream = await getStorage().get(photo.storageKey);
  if (!stream) return new Response("No encontrada", { status: 404 });
  return new Response(stream, {
    headers: { ...headers, "Content-Length": String(photo.sizeBytes) },
  });
}
