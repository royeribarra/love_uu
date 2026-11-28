import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { submitPaymentAction } from "@/app/(app)/tienda/acciones";
import { requireReady } from "@/lib/session";
import { MAX_PENDING_PAYMENTS, PRODUCTS, isProductId, soles } from "@/lib/shop";
import YapeQr from "./YapeQr";

export const metadata: Metadata = { title: "Pagar con Yape · Love uu" };

const ERRORS: Record<string, string> = {
  code: "Revisa el número de operación: son de 4 a 20 letras o números.",
  name: "El nombre es muy largo.",
  duplicate: "Ese número de operación ya se usó. Revisa que lo hayas copiado bien.",
  "too-many": `Ya tienen ${MAX_PENDING_PAYMENTS} pagos en revisión. Espera a que los revisemos.`,
};

const label = { fontSize: "13px", fontWeight: 700 } as const;
const input = {
  height: "52px",
  borderRadius: "14px",
  border: "1px solid #E3D3CC",
  background: "#FFFFFF",
  padding: "0 14px",
  fontFamily: "inherit",
  fontSize: "16px",
  color: "#3B2220",
  boxSizing: "border-box",
} as const;

export default async function Page({ searchParams }: PageProps<"/tienda/pagar">) {
  await requireReady();
  const sp = await searchParams;
  const product = sp.producto;
  if (!isProductId(product)) redirect("/tienda");
  const item = PRODUCTS[product];
  const error = typeof sp.error === "string" ? ERRORS[sp.error] : undefined;
  const number = process.env.YAPE_NUMBER;
  const holder = process.env.YAPE_HOLDER;

  return (
    <div
      style={{
        width: "100%",
        minHeight: "100dvh",
        boxSizing: "border-box",
        padding: "28px 20px 24px",
        background: "#F5EEEA",
        fontFamily: "var(--font-nunito), sans-serif",
        color: "#3B2220",
        display: "flex",
        flexDirection: "column",
        gap: "14px",
      }}
    >
      <Link
        href="/tienda"
        style={{
          alignSelf: "flex-start",
          minHeight: "44px",
          display: "flex",
          alignItems: "center",
          fontWeight: 800,
          textDecoration: "none",
        }}
      >
        ‹ Tienda
      </Link>
      <div>
        <h1
          style={{
            margin: 0,
            fontFamily: "var(--font-fredoka), sans-serif",
            fontWeight: 700,
            fontSize: "28px",
            lineHeight: 1.1,
          }}
        >
          Pagar con Yape
        </h1>
        <p style={{ margin: "6px 0 0", fontSize: "14px", color: "#7A5A55" }}>
          {item.label} · <b style={{ color: "#A03A69", fontSize: "16px" }}>{soles(item.cents)}</b>
        </p>
      </div>

      <div
        style={{
          background: "#FFFFFF",
          borderRadius: "20px",
          padding: "16px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <YapeQr number={number} holder={holder} />
        {holder && <div style={{ fontWeight: 800 }}>{holder}</div>}
        {number && (
          <div style={{ fontSize: "13px", color: "#7A5A55" }}>
            o yapea al <b style={{ color: "#3B2220" }}>{number}</b>
          </div>
        )}
      </div>

      <ol
        style={{
          margin: 0,
          paddingLeft: "22px",
          fontSize: "14px",
          lineHeight: 1.6,
          listStyle: "decimal",
        }}
      >
        <li>
          Yapea exactamente <b>{soles(item.cents)}</b>.
        </li>
        <li>
          En Yape, abre el pago y copia el <b>número de operación</b>.
        </li>
        <li>Pégalo aquí y toca «Ya pagué». Lo verificamos y te avisamos.</li>
      </ol>

      <form
        action={submitPaymentAction}
        style={{ display: "flex", flexDirection: "column", gap: "12px" }}
      >
        <input type="hidden" name="product" value={product} />
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label htmlFor="code" style={label}>
            Número de operación
          </label>
          <input
            id="code"
            name="code"
            required
            minLength={4}
            maxLength={24}
            inputMode="text"
            autoComplete="off"
            placeholder="Ej. 12345678"
            style={input}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label htmlFor="name" style={label}>
            Nombre con el que pagaste (opcional)
          </label>
          <input
            id="name"
            name="name"
            maxLength={60}
            autoComplete="off"
            placeholder="Como aparece en tu Yape"
            style={input}
          />
        </div>
        {error && (
          <div role="alert" style={{ fontWeight: 700, color: "#A33A2E" }}>
            {error}
          </div>
        )}
        <button
          type="submit"
          style={{
            minHeight: "52px",
            borderRadius: "999px",
            border: "none",
            background: "#A03A69",
            color: "#FFFFFF",
            fontFamily: "inherit",
            fontWeight: 800,
            fontSize: "16px",
            cursor: "pointer",
          }}
        >
          Ya pagué
        </button>
      </form>
      <div style={{ fontSize: "12px", color: "#7A5A55", textAlign: "center" }}>
        Si el número no coincide con un pago nuestro, no activamos nada y te lo diremos.
      </div>
    </div>
  );
}
