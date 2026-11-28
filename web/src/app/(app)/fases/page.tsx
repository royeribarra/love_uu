import type { Metadata } from "next";
import { Back, MODO_YO_CSS, ModoYoShell } from "@/components/ModoYo";
import { ModoYoNav } from "@/components/ModoYoNav";
import { MODO_YO_DAYS, PHASES, modoYoDay, phaseOf } from "@/lib/modoyo";
import { requireModoYo } from "@/lib/session";

export const metadata: Metadata = { title: "Fases · Love uu" };

const styles = `${MODO_YO_CSS}
.ph{background:#FFFFFF;border-radius:18px;padding:14px 16px;display:flex;gap:12px;align-items:flex-start}
.n{flex-shrink:0;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px}
.t{font-family:var(--font-fredoka),sans-serif;font-weight:600;font-size:18px}
.x{font-size:13px;line-height:1.45;color:#5F6A6D}
`;

export default async function Page() {
  const state = await requireModoYo();
  const day = modoYoDay(state.journey.startedAt);
  const current = phaseOf(day).n;
  return (
    <>
      <style>{styles}</style>
      <ModoYoShell>
        <Back href="/modo-yo">Hoy</Back>
        <div>
          <h1 className="h1">Tus {MODO_YO_DAYS} días</h1>
          <p style={{ margin: "6px 0 0", fontSize: "14px", lineHeight: 1.45, color: "#5F6A6D" }}>
            Cuatro etapas para acompañarte. Cada persona avanza a su ritmo y puede volver atrás.
          </p>
        </div>
        {PHASES.map((p) => {
          const here = p.n === current;
          return (
            <div
              key={p.n}
              className="ph"
              style={here ? { border: "2px solid #24464F" } : undefined}
            >
              <span
                className="n"
                style={{
                  background: here ? "#24464F" : "#DCE6E8",
                  color: here ? "#FFFFFF" : "#24464F",
                }}
                aria-hidden="true"
              >
                {p.n}
              </span>
              <div>
                <div className="t">
                  {p.name} · días {p.from} a {p.to}
                </div>
                <div className="x">{p.summary}</div>
                {here && (
                  <div
                    style={{
                      fontSize: "13px",
                      fontWeight: 800,
                      color: "#4F8590",
                      marginTop: "4px",
                    }}
                  >
                    Estás aquí · día {Math.min(day, MODO_YO_DAYS)}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <ModoYoNav active="/fases" />
      </ModoYoShell>
    </>
  );
}
