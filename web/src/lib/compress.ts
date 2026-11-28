"use client";

export const MAX_SIDE = 1600;
const QUALITY = 0.82;

/**
 * Reduce la foto a ~1600 px y la guarda como JPEG. Al redibujarla se pierden los datos EXIF
 * (ubicación, modelo del celular) y la foto queda del tamaño justo para subirla.
 */
export async function compressImage(file: File): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("No pudimos leer esa foto.");
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No pudimos preparar la foto.");
  ctx.fillStyle = "#FFFFFF"; // las PNG con transparencia no salen negras en JPEG
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", QUALITY));
  if (!blob) throw new Error("No pudimos preparar la foto.");
  return blob;
}

export type UploadError =
  "size" | "type" | "rate" | "rejected" | "unavailable" | "full" | "network";

export type UploadOutcome = { ok: true; id: string } | { ok: false; reason: UploadError };

/** Comprime y sube una foto. No lanza: devuelve el motivo para mostrarlo. */
export async function uploadPhotoFile(file: File): Promise<UploadOutcome> {
  let blob: Blob;
  try {
    blob = await compressImage(file);
  } catch {
    return { ok: false, reason: "type" };
  }
  const body = new FormData();
  body.set("file", blob, "foto.jpg");
  try {
    const res = await fetch("/api/fotos", { method: "POST", body });
    const data = (await res.json().catch(() => ({}))) as { id?: string; error?: UploadError };
    if (res.ok && data.id) return { ok: true, id: data.id };
    return { ok: false, reason: data.error ?? "network" };
  } catch {
    return { ok: false, reason: "network" };
  }
}

export const UPLOAD_ERRORS: Record<UploadError, string> = {
  size: "La foto es demasiado grande.",
  type: "Ese archivo no es una foto que podamos usar.",
  rate: "Subiste muchas fotos seguidas. Espera unos minutos.",
  rejected: "Una foto no se pudo subir.",
  unavailable: "No pudimos revisar la foto ahora. Inténtalo en un momento.",
  full: "El espacio de ustedes está lleno.",
  network: "No pudimos subir la foto. Revisa tu conexión.",
};
