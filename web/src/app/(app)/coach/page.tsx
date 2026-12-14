import type { Metadata } from "next";
import Link from "next/link";
import { Avisame } from "@/components/Avisame";
import { Helpline, MODO_YO_CSS, ModoYoShell } from "@/components/ModoYo";
import { ModoYoNav } from "@/components/ModoYoNav";
import { getDb } from "@/db";
import { coachEnabled } from "@/lib/coach";
import { EXERCISES } from "@/lib/exercises";
import { getPlus } from "@/lib/payments";
import { requireModoYo } from "@/lib/session";
import { getMyFeatureRequests } from "@/lib/proximamente";

export const metadata: Metadata = { title: "Tu coach · Love uu" };

const styles = `${MODO_YO_CSS}
.ex{background:#FFFFFF;border-radius:18px;padding:14px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px;text-decoration:none;color:#24464F;min-height:56px}
.ex b{font-size:15px}
.ex span{font-size:12px;color:#5F6A6D}
`;

export default async function Page() {
  const state = await requireModoYo();
  const plus = (await getPlus(await getDb(), state.couple!.id)).active;
  const requested = await getMyFeatureRequests(await getDb(), state.user.id);
  const ai = coachEnabled() && plus;

  return (
    <>
      <style>{styles}</style>
      <ModoYoShell>
        <div>
          <h1 className="h1">Tu coach</h1>
          <div className="tiny" style={{ marginTop: "6px", fontWeight: 800 }}>
            Gratis · ejercicios guiados
          </div>
        </div>
        {EXERCISES.map((e) => (
          <Link key={e.slug} href={`/coach/${e.slug}`} className="ex">
            <div>
              <b>{e.title}</b>
              <br />
              <span>
                {e.minutes} min · {e.for}
              </span>
            </div>
            <span style={{ fontSize: "20px" }}>›</span>
          </Link>
        ))}

        <div className="tiny" style={{ fontWeight: 800, marginTop: "6px" }}>
          Con Love uu Plus · coach con IA
        </div>
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <div style={{ fontSize: "14px", lineHeight: 1.45 }}>
            Conversa con un coach que te escucha y te propone algo pequeño para hoy.
          </div>
          <div className="tiny">
            No es terapia. Si hay riesgo, te mostramos la {`Línea 113, opción 5`}.
          </div>
          {ai ? (
            <Link href="/coach/conversar" className="pill main">
              Hablar con mi coach
            </Link>
          ) : (
            <>
              <div className="tiny" style={{ fontWeight: 700 }}>
                {!coachEnabled()
                  ? "El coach con IA llegará muy pronto."
                  : "Está disponible si tenían Love uu Plus al cerrar el espacio."}
              </div>
              {!coachEnabled() && <Avisame id="coach-ia" tone="modoyo" requested={requested.includes("coach-ia")} />}
            </>
          )}
        </div>
        <Helpline />
        <ModoYoNav active="/coach" />
      </ModoYoShell>
    </>
  );
}
