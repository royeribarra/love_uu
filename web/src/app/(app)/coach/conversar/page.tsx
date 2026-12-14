import type { Metadata } from "next";
import { Avisame } from "@/components/Avisame";
import { Back, Helpline, MODO_YO_CSS, ModoYoShell } from "@/components/ModoYo";
import { getDb } from "@/db";
import { coachEnabled, coachHistory } from "@/lib/coach";
import { getPlus } from "@/lib/payments";
import { requireModoYo } from "@/lib/session";
import { getMyFeatureRequests } from "@/lib/proximamente";
import Chat from "./Chat";

export const metadata: Metadata = { title: "Tu coach · Love uu" };

export default async function Page() {
  const state = await requireModoYo();
  const db = await getDb();
  const requested = await getMyFeatureRequests(db, state.user.id);
  const plus = (await getPlus(db, state.couple!.id)).active;
  const enabled = coachEnabled();
  const history = enabled && plus ? await coachHistory(db, state.user.id) : [];
  return (
    <>
      <style>{MODO_YO_CSS}</style>
      <ModoYoShell gap={12} pad="28px 20px 24px">
        <Back href="/coach">Coach</Back>
        <h1 className="h1">Tu coach</h1>
        {!enabled || !plus ? (
          <div
            className="card"
            style={{
              fontSize: "14px",
              lineHeight: 1.5,
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            {!enabled
              ? "El coach con IA llegará muy pronto."
              : "El coach con IA está disponible si tenían Love uu Plus al cerrar el espacio."}
            {!enabled && <Avisame id="coach-ia" tone="modoyo" requested={requested.includes("coach-ia")} />}
          </div>
        ) : (
          <Chat initial={history.map((h) => ({ id: h.id, role: h.role, body: h.body }))} />
        )}
        <div className="tiny">
          No es terapia y no reemplaza a un profesional. Si hay riesgo, te mostramos la Línea 113,
          opción 5.
        </div>
        <Helpline />
      </ModoYoShell>
    </>
  );
}
