import Link from "next/link";
import { HELPLINE } from "@/lib/coach";

/** Marco de las pantallas de Modo yo: paleta fría, distinta a la de pareja. */
export function ModoYoShell({
  children,
  gap = 12,
  pad = "28px 20px 12px",
}: {
  children: React.ReactNode;
  gap?: number;
  pad?: string;
}) {
  return (
    <div
      style={{
        width: "100%",
        minHeight: "100dvh",
        boxSizing: "border-box",
        padding: pad,
        background: "#EEF1F1",
        fontFamily: "var(--font-nunito), sans-serif",
        color: "#24464F",
        display: "flex",
        flexDirection: "column",
        gap,
      }}
    >
      {children}
    </div>
  );
}

export const MODO_YO_CSS = `
.card{background:#FFFFFF;border-radius:20px;padding:14px 16px}
.tiny{font-size:12px;color:#5F6A6D}
.h1{margin:0;font-family:var(--font-fredoka),sans-serif;font-weight:700;font-size:28px;line-height:1.1}
.pill{min-height:48px;border-radius:999px;font-family:var(--font-nunito),sans-serif;font-weight:800;font-size:15px;cursor:pointer;display:flex;align-items:center;justify-content:center;text-decoration:none;padding:0 18px}
.pill.main{background:#24464F;color:#FFFFFF;border:none}
.pill.soft{background:#FFFFFF;color:#24464F;border:1px solid #D9DEDF}
.pill:disabled{opacity:.6;cursor:default}
.field{border-radius:16px;border:1px solid #D9DEDF;background:#FFFFFF;padding:12px 14px;font-family:var(--font-nunito),sans-serif;font-size:16px;color:#24464F;resize:none;box-sizing:border-box;width:100%}
`;

export function Logo() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        fontFamily: "var(--font-fredoka), sans-serif",
        fontWeight: 700,
        fontSize: "22px",
        letterSpacing: "-0.03em",
        color: "#24464F",
      }}
    >
      love u
      <svg width="8" height="7" viewBox="0 0 20 18" aria-hidden="true" style={{ margin: "0 2px" }}>
        <path
          d="M10 17.5C10 17.5 0.5 11.5 0.5 5.6C0.5 2.6 2.9 0.5 5.6 0.5C7.5 0.5 9.1 1.6 10 3.2C10.9 1.6 12.5 0.5 14.4 0.5C17.1 0.5 19.5 2.6 19.5 5.6C19.5 11.5 10 17.5 10 17.5Z"
          fill="#4F8590"
        />
      </svg>
    </div>
  );
}

export function Helpline({ strong = false }: { strong?: boolean }) {
  return (
    <div
      role="note"
      style={{
        background: strong ? "#DCE6E8" : "transparent",
        borderRadius: "16px",
        padding: strong ? "12px 14px" : 0,
        fontSize: "13px",
        lineHeight: 1.45,
        color: "#24464F",
      }}
    >
      Hablar con un profesional ayuda. <b>{HELPLINE}</b>.
    </div>
  );
}

export function Back({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      style={{
        alignSelf: "flex-start",
        minHeight: "44px",
        display: "flex",
        alignItems: "center",
        fontWeight: 800,
        textDecoration: "none",
        color: "#24464F",
      }}
    >
      ‹ {children}
    </Link>
  );
}
