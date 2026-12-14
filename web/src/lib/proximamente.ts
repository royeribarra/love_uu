import { and, count, eq, isNull, sql } from "drizzle-orm";
import type { Db } from "@/db/types";
import { featureRequests } from "@/db/schema";
import { FEATURES, FEATURE_IDS, type FeatureId } from "@/lib/proximamente-data";

export * from "@/lib/proximamente-data";

/** Qué funciones pidió esta persona. */
export async function getMyFeatureRequests(db: Db, userId: string): Promise<FeatureId[]> {
  const rows = await db
    .select({ id: featureRequests.featureId })
    .from(featureRequests)
    .where(eq(featureRequests.userId, userId));
  return rows.map((r) => r.id).filter((id): id is FeatureId => id in FEATURES);
}

/** Pedir que le avisen. Repetirlo no cuenta dos veces. */
export async function requestFeature(
  db: Db,
  input: { userId: string; featureId: FeatureId },
): Promise<void> {
  await db
    .insert(featureRequests)
    .values({ userId: input.userId, featureId: input.featureId })
    .onConflictDoNothing();
}

/** Para la administración: cuántas personas pidió cada función y cuántas faltan avisar. */
export async function featureRequestCounts(db: Db) {
  const rows = await db
    .select({
      id: featureRequests.featureId,
      total: count(),
      pending: sql<number>`count(*) filter (where ${featureRequests.notifiedAt} is null)::int`,
    })
    .from(featureRequests)
    .groupBy(featureRequests.featureId);
  return FEATURE_IDS.map((id) => {
    const r = rows.find((x) => x.id === id);
    return { id, name: FEATURES[id].name, total: Number(r?.total ?? 0), pending: r?.pending ?? 0 };
  }).sort((a, b) => b.total - a.total);
}

/**
 * Cuando una función sale: avisa a quienes la pidieron y todavía no recibieron el aviso. Cada
 * persona se marca antes de enviar, así no se le avisa dos veces aunque se pulse otra vez.
 */
export async function notifyFeatureLaunch(
  db: Db,
  featureId: FeatureId,
  send: (
    userId: string,
    payload: { title: string; body: string; url: string; tag: string },
  ) => Promise<number>,
): Promise<{ notified: number; delivered: number }> {
  const marked = await db
    .update(featureRequests)
    .set({ notifiedAt: new Date() })
    .where(and(eq(featureRequests.featureId, featureId), isNull(featureRequests.notifiedAt)))
    .returning({ userId: featureRequests.userId });
  let delivered = 0;
  const f = FEATURES[featureId];
  for (const m of marked) {
    const n = await send(m.userId, {
      title: "Love uu",
      body: `¡Ya salió! ${f.name} ya está en la app ✨`,
      url: f.url,
      tag: `salio-${featureId}`,
    });
    if (n > 0) delivered++;
  }
  return { notified: marked.length, delivered };
}
