import "server-only";

export type ModerationResult =
  { ok: true; reviewed: boolean } | { ok: false; reason: "rejected" | "unavailable" };

/** La revisión automática solo existe si hay una clave configurada. */
export const moderationEnabled = () => Boolean(process.env.OPENAI_API_KEY);

const DEFAULT_URL = "https://api.openai.com/v1/moderations";

/**
 * Revisa una imagen con el modelo de moderación de OpenAI. Se rechaza si detecta contenido sexual
 * (incluye menores). Si el servicio falla, NO se aprueba: es mejor pedir reintentar que dejar pasar.
 */
export async function moderateImage(
  bytes: Uint8Array,
  contentType: string,
  fetchFn: typeof fetch = fetch,
): Promise<ModerationResult> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return { ok: true, reviewed: false };
  try {
    const res = await fetchFn(process.env.MODERATION_API_URL || DEFAULT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: "omni-moderation-latest",
        input: [
          {
            type: "image_url",
            image_url: {
              url: `data:${contentType};base64,${Buffer.from(bytes).toString("base64")}`,
            },
          },
        ],
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return { ok: false, reason: "unavailable" };
    const data = (await res.json()) as {
      results?: { categories?: Record<string, boolean> }[];
    };
    const categories = data.results?.[0]?.categories;
    if (!categories) return { ok: false, reason: "unavailable" };
    if (categories["sexual"] || categories["sexual/minors"])
      return { ok: false, reason: "rejected" };
    return { ok: true, reviewed: true };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}
