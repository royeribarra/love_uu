import { auth } from "@/auth";
import { getDb } from "@/db";
import { MAX_AVATAR_BYTES, removeAvatar, uploadAvatar } from "@/lib/avatar";
import { getFlowState } from "@/lib/couple";
import { moderateImage } from "@/lib/moderation";
import { getStorage } from "@/lib/storage";

const STATUS = { size: 413, type: 415, rate: 429, rejected: 422, unavailable: 503 } as const;

async function me() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const db = await getDb();
  const state = await getFlowState(db, session.user.id);
  return state ? { db, userId: state.user.id } : null;
}

/** Sube la foto de perfil (ya reducida por la app). Reemplaza la anterior. */
export async function POST(req: Request) {
  const u = await me();
  if (!u) return Response.json({ error: "no-session" }, { status: 401 });
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_AVATAR_BYTES + 16 * 1024) {
    return Response.json({ error: "size" }, { status: 413 });
  }
  let file: FormDataEntryValue | null;
  try {
    file = (await req.formData()).get("file");
  } catch {
    return Response.json({ error: "type" }, { status: 400 });
  }
  if (!(file instanceof File)) return Response.json({ error: "type" }, { status: 400 });
  const result = await uploadAvatar(u.db, getStorage(), {
    userId: u.userId,
    bytes: new Uint8Array(await file.arrayBuffer()),
    moderate: moderateImage,
  });
  if (!result.ok) return Response.json({ error: result.reason }, { status: STATUS[result.reason] });
  return Response.json({ version: result.version });
}

/** Quita la foto de perfil. */
export async function DELETE() {
  const u = await me();
  if (!u) return Response.json({ error: "no-session" }, { status: 401 });
  await removeAvatar(u.db, getStorage(), u.userId);
  return Response.json({ ok: true });
}
