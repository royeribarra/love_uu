import { auth } from "@/auth";
import { getDb } from "@/db";
import { getFlowState } from "@/lib/couple";
import { moderateImage } from "@/lib/moderation";
import { MAX_PHOTO_BYTES, uploadPhoto } from "@/lib/photos";
import { getStorage } from "@/lib/storage";

const STATUS = {
  size: 413,
  type: 415,
  rate: 429,
  rejected: 422,
  unavailable: 503,
  full: 507,
} as const;

/** Sube UNA foto (ya comprimida por la app). Devuelve su id para usarla en un recuerdo o en el chat. */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "no-session" }, { status: 401 });

  const db = await getDb();
  const state = await getFlowState(db, session.user.id);
  if (!state?.couple || state.couple.status !== "active") {
    return Response.json({ error: "no-space" }, { status: 403 });
  }

  // Corta antes de leer el cuerpo si ya declara ser demasiado grande.
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_PHOTO_BYTES + 64 * 1024)
    return Response.json({ error: "size" }, { status: 413 });

  let file: FormDataEntryValue | null;
  try {
    file = (await req.formData()).get("file");
  } catch {
    return Response.json({ error: "type" }, { status: 400 });
  }
  if (!(file instanceof File)) return Response.json({ error: "type" }, { status: 400 });

  const result = await uploadPhoto(db, getStorage(), {
    coupleId: state.couple.id,
    uploaderId: state.user.id,
    bytes: new Uint8Array(await file.arrayBuffer()),
    moderate: moderateImage,
  });
  if (!result.ok) return Response.json({ error: result.reason }, { status: STATUS[result.reason] });
  return Response.json({ id: result.id });
}
