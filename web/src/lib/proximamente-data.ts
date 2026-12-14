/**
 * Funciones «Muy pronto» que la gente puede pedir con «Avísame cuando salga». Sin base de datos,
 * para que también las use el navegador. Para agregar una, súmala aquí y usa su id en <Avisame>.
 */
export const FEATURES = {
  videos: { name: "Videos en recuerdos", url: "/recuerdos" },
  "coach-ia": { name: "Coach con IA", url: "/coach" },
  razas: { name: "Razas nuevas para la mascota", url: "/tienda" },
  accesorios: { name: "Accesorios y camitas", url: "/tienda" },
  zumbidos: { name: "Zumbidos especiales", url: "/tienda" },
} as const;
export type FeatureId = keyof typeof FEATURES;
export const FEATURE_IDS = Object.keys(FEATURES) as [FeatureId, ...FeatureId[]];
