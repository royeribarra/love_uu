"use client";
import type { FeatureId } from "@/lib/proximamente-data";

import { BackLink } from "@/components/BackLink";
import { Avisame, MuyPronto } from "@/components/Avisame";
import Link from "next/link";
import { useState } from "react";
import { fullDateEs, todayLima } from "@/lib/dates";
import { CREDIT_PACKS, PRODUCTS, soles } from "@/lib/shop";

const styles = `
.ben{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.4}
.ben.soon{color:#7A5A55}
.pack{flex:1 1 0;min-width:0;background:#FFFFFF;border-radius:18px;padding:12px 10px;display:flex;flex-direction:column;align-items:center;gap:2px;border:2px solid #E3D3CC;cursor:pointer;font-family:var(--font-nunito),sans-serif;color:#3B2220}
.tiny{font-size:12px;color:#7A5A55}
.cta{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:999px;background:#A03A69;color:#FFFFFF;font-weight:800;font-size:16px;text-decoration:none}
.cta.alt{background:#FFFFFF;color:#A03A69;border:2px solid #A03A69}
`;

const Heart = () => (
  <svg
    width="16"
    height="14"
    viewBox="0 0 20 18"
    aria-hidden="true"
    style={{ flexShrink: 0, marginTop: 3 }}
  >
    <path
      d="M10 17.5C10 17.5 0.5 11.5 0.5 5.6C0.5 2.6 2.9 0.5 5.6 0.5C7.5 0.5 9.1 1.6 10 3.2C10.9 1.6 12.5 0.5 14.4 0.5C17.1 0.5 19.5 2.6 19.5 5.6C19.5 11.5 10 17.5 10 17.5Z"
      fill="#E8697D"
    />
  </svg>
);

type Props = {
  plusUntil: string | null;
  balance: number;
  pending: number;
  petName: string;
  /** Funciones «Muy pronto» que ya pidió. */
  requested: FeatureId[];
};

export default function TiendaClient({ plusUntil, balance, pending, petName, requested }: Props) {
  const [pack, setPack] = useState<(typeof CREDIT_PACKS)[number]>("credits_250");
  const untilDay = plusUntil ? plusUntil.slice(0, 10) : null; // día calendario (UTC); basta para mostrar
  const hasPlus = !!untilDay && untilDay >= todayLima();

  return (
    <>
      <style>{styles}</style>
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
          gap: "16px",
        }}
      >
        <BackLink fallback="/ajustes" />

        {pending > 0 && (
          <Link
            href="/suscripcion-lista"
            style={{
              background: "#F7D5DC",
              borderRadius: "14px",
              padding: "10px 14px",
              fontWeight: 800,
              fontSize: "14px",
              textDecoration: "none",
              color: "#3B2220",
            }}
          >
            Tienes {pending === 1 ? "un pago" : `${pending} pagos`} en revisión ›
          </Link>
        )}

        <div
          style={{
            background: "#FFFFFF",
            borderRadius: "24px",
            padding: "18px",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
            <div>
              <h1
                style={{
                  margin: 0,
                  fontFamily: "var(--font-fredoka), sans-serif",
                  fontWeight: 700,
                  fontSize: "24px",
                  lineHeight: 1.1,
                }}
              >
                Membresía de pareja
              </h1>
              <div style={{ fontSize: "14px", marginTop: "4px" }}>
                Uno paga,
                <br />
                los dos disfrutan
              </div>
            </div>
            <div style={{ textAlign: "right", flexShrink: 0 }}>
              <div
                style={{
                  fontFamily: "var(--font-fredoka), sans-serif",
                  fontWeight: 700,
                  fontSize: "26px",
                  color: "#A03A69",
                }}
              >
                {soles(PRODUCTS.plus_monthly.cents)}
              </div>
              <div className="tiny">al mes</div>
            </div>
          </div>
          <div
            style={{
              background: "#F7D5DC",
              borderRadius: "999px",
              padding: "6px 12px",
              fontSize: "13px",
              fontWeight: 800,
              alignSelf: "flex-start",
            }}
          >
            O {soles(PRODUCTS.plus_yearly.cents)} al año: ahorran 30 %
          </div>

          {hasPlus && (
            <div role="status" style={{ fontWeight: 800, color: "#A03A69" }}>
              ✓ Ya son Plus hasta el {fullDateEs(untilDay!)}
            </div>
          )}

          <div className="ben">
            <Heart />
            50 GB para sus recuerdos
          </div>
          <div className="ben">
            <Heart />
            50 créditos de regalo cada mes
          </div>
          <div className="ben soon">
            <Heart />
            <span>
              <b style={{ color: "#A03A69" }}>Muy pronto con Plus:</b> preguntas temáticas,
              accesorios de temporada y coach con IA
            </span>
          </div>

          <Link className="cta" href="/tienda/pagar?producto=plus_yearly">
            {hasPlus ? "Extender un año" : "Suscribirnos por un año"} ·{" "}
            {soles(PRODUCTS.plus_yearly.cents)}
          </Link>
          <Link className="cta alt" href="/tienda/pagar?producto=plus_monthly">
            {hasPlus ? "Extender un mes" : "Pagar un mes"} · {soles(PRODUCTS.plus_monthly.cents)}
          </Link>
          <div className="tiny" style={{ textAlign: "center" }}>
            Sin cobros automáticos: pagan cuando quieran. Si se separan, nadie sigue pagando por el
            otro.
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <div
              style={{
                fontFamily: "var(--font-fredoka), sans-serif",
                fontWeight: 600,
                fontSize: "20px",
              }}
            >
              Créditos
            </div>
            <div style={{ fontWeight: 800, color: "#A03A69" }}>Tienen {balance}</div>
          </div>
          <div className="tiny">Para razas, accesorios, camitas y zumbidos especiales.</div>
          <div
            style={{ display: "flex", gap: "8px" }}
            role="group"
            aria-label="Paquetes de créditos"
          >
            {CREDIT_PACKS.map((id) => {
              const on = id === pack;
              return (
                <button
                  key={id}
                  type="button"
                  className="pack"
                  onClick={() => setPack(id)}
                  aria-pressed={on}
                  style={{ borderColor: on ? "#A03A69" : "#E3D3CC" }}
                >
                  <span
                    style={{
                      fontFamily: "var(--font-fredoka), sans-serif",
                      fontWeight: 700,
                      fontSize: "24px",
                    }}
                  >
                    {PRODUCTS[id].credits}
                  </span>
                  <span style={{ fontSize: "12px", fontWeight: 700 }}>créditos</span>
                  <span style={{ fontSize: "13px", fontWeight: 800 }}>
                    {soles(PRODUCTS[id].cents)}
                  </span>
                </button>
              );
            })}
          </div>
          <Link className="cta" href={`/tienda/pagar?producto=${pack}`}>
            Comprar {PRODUCTS[pack].credits} créditos · {soles(PRODUCTS[pack].cents)}
          </Link>
        </div>

        <div
          style={{
            background: "#FFFFFF",
            borderRadius: "16px",
            padding: "10px 14px",
            display: "flex",
            flexDirection: "column",
            gap: "6px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <MuyPronto />
            <b style={{ fontSize: "14px" }}>En qué usar sus créditos</b>
          </div>
          {[
            [
              "razas",
              "🐶",
              `Razas nuevas para ${petName}`,
              "Se quedan con ustedes aunque termine Plus",
            ],
            ["accesorios", "🎀", "Accesorios y camitas", "Para su casita"],
            ["zumbidos", "📳", "Zumbidos especiales", "Nuevos patrones para sorprender"],
          ].map(([id, emoji, title, desc]) => (
            // los ids de esta lista están en lib/proximamente-data
            <div
              key={id}
              style={{ display: "flex", alignItems: "center", gap: "10px", minHeight: "44px" }}
            >
              <span style={{ fontSize: "20px" }} aria-hidden="true">
                {emoji}
              </span>
              <span style={{ flex: "1 1 auto", fontSize: "13px", lineHeight: 1.3 }}>
                <b style={{ display: "block" }}>{title}</b>
                <span className="tiny">{desc}</span>
              </span>
              <Avisame
                id={id as FeatureId}
                label="Avísame"
                requested={requested.includes(id as FeatureId)}
              />
            </div>
          ))}
        </div>

        <div className="tiny" style={{ marginTop: "auto", textAlign: "center" }}>
          El pago se hace con Yape y lo verificamos a mano, normalmente el mismo día.
        </div>
      </div>
    </>
  );
}
