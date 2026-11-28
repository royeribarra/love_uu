import Link from "next/link";
import { TERMS_VERSION } from "@/lib/constants";
import { fullDateEs } from "@/lib/dates";

/** Datos de quien opera Love uu. Se leen del entorno; si faltan se ven marcados para completarlos. */
export function legalInfo() {
  return {
    name: process.env.LEGAL_NAME,
    ruc: process.env.LEGAL_RUC,
    address: process.env.LEGAL_ADDRESS,
    email: process.env.SUPPORT_EMAIL,
  };
}

export function Fill({ value, label }: { value?: string; label: string }) {
  if (value) return <b>{value}</b>;
  return (
    <mark style={{ background: "#F7D5DC", padding: "0 4px", borderRadius: "4px" }}>
      [completar: {label}]
    </mark>
  );
}

export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <article
      style={{
        width: "100%",
        minHeight: "100dvh",
        boxSizing: "border-box",
        padding: "24px 20px 48px",
        background: "#F5EEEA",
        fontFamily: "var(--font-nunito), sans-serif",
        color: "#3B2220",
        fontSize: "15px",
        lineHeight: 1.6,
      }}
    >
      <Link
        href="/registro"
        style={{
          display: "inline-flex",
          minHeight: "44px",
          alignItems: "center",
          fontWeight: 800,
          textDecoration: "none",
        }}
      >
        ‹ Volver
      </Link>
      <h1
        style={{
          margin: "4px 0 2px",
          fontFamily: "var(--font-fredoka), sans-serif",
          fontWeight: 700,
          fontSize: "30px",
          lineHeight: 1.1,
        }}
      >
        {title}
      </h1>
      <div style={{ fontSize: "13px", color: "#7A5A55", marginBottom: "16px" }}>
        Versión del {fullDateEs(TERMS_VERSION)}
      </div>
      {children}
      <nav
        aria-label="Documentos legales"
        style={{
          marginTop: "32px",
          display: "flex",
          gap: "16px",
          fontSize: "14px",
          fontWeight: 800,
        }}
      >
        <Link href="/terminos">Términos</Link>
        <Link href="/privacidad">Privacidad</Link>
      </nav>
    </article>
  );
}

export const H2 = ({ id, children }: { id?: string; children: React.ReactNode }) => (
  <h2
    id={id}
    style={{
      margin: "24px 0 6px",
      fontFamily: "var(--font-fredoka), sans-serif",
      fontWeight: 600,
      fontSize: "20px",
      lineHeight: 1.2,
    }}
  >
    {children}
  </h2>
);

export const P = ({ children }: { children: React.ReactNode }) => (
  <p style={{ margin: "0 0 10px" }}>{children}</p>
);

export const UL = ({ children }: { children: React.ReactNode }) => (
  <ul style={{ margin: "0 0 10px", paddingLeft: "20px", listStyle: "disc" }}>{children}</ul>
);
