"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { answerPlanAction, resetPlansAction } from "@/app/(app)/acciones";
import type { PlansView } from "@/lib/plans";
import { PET_CSS, petClass } from "@/lib/ui";

const styles = `${PET_CSS}
.ans{flex:1 1 0;min-height:56px;border-radius:999px;font-family:var(--font-nunito),sans-serif;font-weight:800;font-size:17px;cursor:pointer}
.ans:disabled{opacity:.6;cursor:default}
.chip{background:#F7D5DC;border-radius:999px;padding:8px 14px;font-size:14px;font-weight:700}
`;

type Props = { view: PlansView; partner: string; species: "dog" | "cat" };

export default function CoincidenciasClient({ view, partner, species }: Props) {
  const router = useRouter();
  const [mine, setMine] = useState(view.mine);
  const [error, setError] = useState(false);
  const [pending, start] = useTransition();

  const pendingCards = view.cards.filter((c) => mine[c.id] === undefined);
  const current = pendingCards[0];
  const index = view.cards.length - pendingCards.length;
  const done = !current;

  function answer(yes: boolean) {
    if (!current) return;
    const id = current.id;
    setMine((m) => ({ ...m, [id]: yes }));
    setError(false);
    start(async () => {
      const ok = await answerPlanAction(id, yes).catch(() => false);
      if (!ok) {
        setMine((m) => {
          const copy = { ...m };
          delete copy[id];
          return copy;
        });
        setError(true);
        return;
      }
      if (pendingCards.length === 1) router.refresh(); // terminé: trae las coincidencias
    });
  }

  function restart() {
    start(async () => {
      await resetPlansAction();
      setMine({});
      router.refresh();
    });
  }

  const matches = done ? view.matches : [];
  const title = matches.length
    ? `Coincidieron en ${matches.length} ${matches.length === 1 ? "plan" : "planes"}`
    : view.partnerDone
      ? "Esta semana no coincidieron"
      : `Esperando a ${partner}`;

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
        <Link
          href="/planes"
          style={{
            alignSelf: "flex-start",
            minHeight: "44px",
            display: "flex",
            alignItems: "center",
            fontWeight: 800,
            textDecoration: "none",
          }}
        >
          ‹ Nuestros planes
        </Link>
        <div>
          <h1
            style={{
              margin: 0,
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: 700,
              fontSize: "28px",
              lineHeight: 1.05,
            }}
          >
            Planes de esta semana
          </h1>
          <p style={{ margin: "6px 0 0", fontSize: "14px", lineHeight: 1.45, color: "#7A5A55" }}>
            Responde en privado. {partner} solo verá los planes en los que los dos dijeron sí.
          </p>
        </div>

        {!done && (
          <>
            <div
              style={{ fontSize: "13px", fontWeight: 800, color: "#7A5A55", textAlign: "center" }}
            >
              Plan {index + 1} de {view.cards.length}
            </div>
            <div
              style={{
                flexGrow: 1,
                background: "#FFFFFF",
                borderRadius: "28px",
                boxShadow: "0 12px 30px -18px #3B2220",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "14px",
                padding: "24px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontSize: "12px",
                  fontWeight: 800,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "#A03A69",
                }}
              >
                ¿Te animas?
              </div>
              <div
                style={{
                  fontFamily: "var(--font-fredoka), sans-serif",
                  fontWeight: 700,
                  fontSize: "34px",
                  lineHeight: 1.1,
                }}
              >
                {current.text}
              </div>
            </div>
            {error && (
              <div role="alert" style={{ fontWeight: 700, color: "#A33A2E", textAlign: "center" }}>
                No se pudo guardar. Inténtalo otra vez.
              </div>
            )}
            <div style={{ display: "flex", gap: "12px" }}>
              <button
                type="button"
                className="ans"
                onClick={() => answer(false)}
                disabled={pending}
                style={{ background: "#FFFFFF", color: "#3B2220", border: "2px solid #E3D3CC" }}
              >
                No por ahora
              </button>
              <button
                type="button"
                className="ans"
                onClick={() => answer(true)}
                disabled={pending}
                style={{ background: "#A03A69", color: "#FFFFFF", border: "2px solid #A03A69" }}
              >
                ¡Sí!
              </button>
            </div>
          </>
        )}

        {done && (
          <>
            <div
              style={{
                flexGrow: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "14px",
                textAlign: "center",
                paddingTop: "12px",
              }}
            >
              <div
                className={petClass(species, 3)}
                role="img"
                aria-label="Tu mascota feliz"
                style={{ width: "150px", height: "126px", borderRadius: "22px" }}
              />
              <div
                style={{
                  fontFamily: "var(--font-fredoka), sans-serif",
                  fontWeight: 700,
                  fontSize: "26px",
                }}
              >
                {title}
              </div>
              {matches.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    gap: "8px",
                  }}
                >
                  {matches.map((m) => (
                    <span key={m} className="chip">
                      {m}
                    </span>
                  ))}
                </div>
              )}
              <div style={{ fontSize: "13px", color: "#7A5A55" }}>
                {view.partnerDone
                  ? `${partner} ya respondió esta semana. Los no nunca se muestran.`
                  : `Cuando ${partner} responda, aquí aparecerán los planes en los que coincidan.`}
              </div>
            </div>
            <button
              type="button"
              onClick={restart}
              disabled={pending}
              style={{
                minHeight: "48px",
                borderRadius: "999px",
                border: "1px solid #E3D3CC",
                background: "#FFFFFF",
                fontFamily: "var(--font-nunito), sans-serif",
                fontWeight: 800,
                color: "#3B2220",
                cursor: "pointer",
              }}
            >
              Responder de nuevo
            </button>
            <Link
              href="/planes"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "52px",
                borderRadius: "999px",
                background: "#A03A69",
                color: "#FFFFFF",
                fontWeight: 800,
                fontSize: "16px",
                textDecoration: "none",
              }}
            >
              Ver Nuestros planes
            </Link>
          </>
        )}
      </div>
    </>
  );
}
