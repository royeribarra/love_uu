/** Catálogo de la tienda. Los precios están en céntimos de sol (S/ 11.90 = 1190). */
export const PRODUCTS = {
  plus_monthly: {
    kind: "plus",
    label: "Love uu Plus · 1 mes",
    cents: 1190,
    months: 1,
    tier: "monthly",
  },
  plus_yearly: {
    kind: "plus",
    label: "Love uu Plus · 1 año",
    cents: 9990,
    months: 12,
    tier: "yearly",
  },
  credits_100: { kind: "credits", label: "100 créditos", cents: 490, credits: 100 },
  credits_250: { kind: "credits", label: "250 créditos", cents: 990, credits: 250 },
  credits_600: { kind: "credits", label: "600 créditos", cents: 1990, credits: 600 },
} as const;

export type ProductId = keyof typeof PRODUCTS;
export const PRODUCT_IDS = Object.keys(PRODUCTS) as [ProductId, ...ProductId[]];
export const CREDIT_PACKS = ["credits_100", "credits_250", "credits_600"] as const;

/** Créditos de regalo cada mes para quienes tienen Plus. */
export const MONTHLY_GIFT_CREDITS = 50;
/** Pagos sin revisar que una pareja puede tener a la vez. */
export const MAX_PENDING_PAYMENTS = 3;

export const soles = (cents: number) => `S/ ${(cents / 100).toFixed(2)}`;

export const isProductId = (v: unknown): v is ProductId => typeof v === "string" && v in PRODUCTS;

/** Texto corto de un producto para listas y avisos. */
export const productLabel = (id: ProductId) => PRODUCTS[id].label;

/** Motivos que puede elegir quien revisa un pago; la persona los ve tal cual. */
export const REJECT_REASONS = [
  "No encontramos el pago en Yape",
  "El monto no coincide",
  "El número de operación no es correcto",
] as const;
