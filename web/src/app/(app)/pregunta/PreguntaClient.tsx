"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { answerQuestionAction, commentAction, reactAction } from "@/app/(app)/acciones";
import { BottomNav } from "@/components/BottomNav";
import { MAX_ANSWER, REACTIONS, type QuestionView } from "@/lib/question";
import { PET_CSS, petClass, plural } from "@/lib/ui";

const styles = `${PET_CSS}
.card{background:#FFFFFF;border-radius:20px;padding:14px 16px}
.tiny{font-size:12px;color:#7A5A55}
.chip{background:#F7D5DC;border-radius:999px;padding:6px 12px;font-size:13px;font-weight:700}
.pill{min-height:44px;flex:1 1 0;border-radius:999px;border:1px solid #E3D3CC;background:#FFFFFF;font-family:var(--font-nunito),sans-serif;font-weight:700;color:#3B2220;cursor:pointer}
.primary{min-height:52px;border-radius:999px;border:none;background:#A03A69;color:#FFFFFF;font-family:var(--font-nunito),sans-serif;font-weight:800;font-size:16px;cursor:pointer}
.primary:disabled{opacity:.6;cursor:default}
.field{border-radius:16px;border:1px solid #E3D3CC;background:#FFFFFF;padding:12px 14px;font-family:var(--font-nunito),sans-serif;font-size:15px;color:#3B2220;resize:none;box-sizing:border-box;width:100%}
`;

type Props = {
  view: QuestionView;
  dateLabel: string;
  partner: string;
  pet: { name: string; species: "dog" | "cat"; level: number };
  streak: number;
  plans: { matches: string[]; answered: number; total: number };
};

export default function PreguntaClient({ view, dateLabel, partner, pet, streak, plans }: Props) {
  const router = useRouter();
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [reaction, setReaction] = useState(view.partner?.reaction ?? null);
  const [comment, setComment] = useState(view.partner?.comment ?? "");
  const [commenting, setCommenting] = useState(false);
  const [savedComment, setSavedComment] = useState(view.partner?.comment ?? null);
  const [pending, start] = useTransition();

  const answered = !!view.mine;

  function submit() {
    setError(null);
    start(async () => {
      const res = await answerQuestionAction(draft);
      if (!res.ok) {
        setError(res.reason === "empty" ? "Escribe tu respuesta primero." : "Ya respondiste hoy.");
        return;
      }
      router.refresh(); // trae la respuesta de tu pareja (si ya respondió) y la racha
    });
  }

  function react(r: string) {
    const next = reaction === r ? null : r;
    setReaction(next);
    start(async () => {
      if (!(await reactAction(next))) setReaction(reaction);
    });
  }

  function saveComment() {
    start(async () => {
      if (await commentAction(comment)) {
        setSavedComment(comment.trim() || null);
        setCommenting(false);
      }
    });
  }

  return (
    <>
      <style>{styles}</style>
      <div
        style={{
          width: "100%",
          minHeight: "100dvh",
          boxSizing: "border-box",
          padding: "28px 20px 12px",
          background: "#F5EEEA",
          fontFamily: "var(--font-nunito), sans-serif",
          color: "#3B2220",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h1
            style={{
              margin: 0,
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: 600,
              fontSize: "22px",
            }}
          >
            Pregunta del día
          </h1>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontWeight: 800,
              fontSize: "13px",
            }}
          >
            <svg width="14" height="13" viewBox="0 0 20 18" aria-hidden="true">
              <path
                d="M10 17.5C10 17.5 0.5 11.5 0.5 5.6C0.5 2.6 2.9 0.5 5.6 0.5C7.5 0.5 9.1 1.6 10 3.2C10.9 1.6 12.5 0.5 14.4 0.5C17.1 0.5 19.5 2.6 19.5 5.6C19.5 11.5 10 17.5 10 17.5Z"
                fill="#E8697D"
              />
            </svg>
            {plural(streak, "día", "días")}
          </div>
        </div>

        <div
          style={{
            background: "#E6DAD3",
            borderRadius: "24px",
            padding: "20px 18px",
            display: "flex",
            flexDirection: "column",
            gap: "6px",
          }}
        >
          <div
            className="tiny"
            style={{ fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase" }}
          >
            {dateLabel}
          </div>
          <div
            style={{
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: 700,
              fontSize: "28px",
              lineHeight: 1.1,
              color: "#A03A69",
            }}
          >
            {view.text}
          </div>
        </div>

        {!answered && (
          <>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <label htmlFor="resp" style={{ fontSize: "13px", fontWeight: 700 }}>
                Tu respuesta
              </label>
              <textarea
                id="resp"
                className="field"
                rows={3}
                maxLength={MAX_ANSWER}
                placeholder="Escribe aquí…"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <div className="tiny" style={{ textAlign: "right" }}>
                No se puede cambiar después de enviarla.
              </div>
            </div>
            <div className="card" style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div
                className={petClass(pet.species, 5)}
                role="img"
                aria-label={`${pet.name} esperando`}
                style={{ width: "76px", height: "64px", borderRadius: "12px", flexShrink: 0 }}
              />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 800, fontSize: "15px" }}>
                  {view.partnerAnswered ? `${partner} ya respondió` : `${partner} aún no responde`}
                </div>
                <div className="tiny">
                  {view.partnerAnswered
                    ? "Su respuesta se revela cuando respondas tú."
                    : "Verás su respuesta cuando los dos respondan."}
                </div>
              </div>
            </div>
            {error && (
              <div role="alert" style={{ fontWeight: 700, color: "#A33A2E" }}>
                {error}
              </div>
            )}
            <button
              type="button"
              className="primary"
              onClick={submit}
              disabled={pending || !draft.trim()}
            >
              {view.partnerAnswered ? "Responder y revelar" : "Enviar respuesta"}
            </button>
          </>
        )}

        {answered && (
          <div className="card" style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <div className="tiny" style={{ fontWeight: 800 }}>
              Tu respuesta
            </div>
            <div style={{ fontSize: "15px", lineHeight: 1.45 }}>{view.mine!.body}</div>
            {(view.mine!.reaction || view.mine!.comment) && (
              <div className="tiny" style={{ marginTop: "4px" }}>
                {partner}: {view.mine!.reaction} {view.mine!.comment && `«${view.mine!.comment}»`}
              </div>
            )}
          </div>
        )}

        {answered && !view.partner && (
          <div className="card" style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              className={petClass(pet.species, 5)}
              role="img"
              aria-label={`${pet.name} esperando`}
              style={{ width: "76px", height: "64px", borderRadius: "12px", flexShrink: 0 }}
            />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 800, fontSize: "15px" }}>Esperando a {partner}</div>
              <div className="tiny">
                Cuando responda, verás su respuesta y la racha sumará un día.
              </div>
            </div>
          </div>
        )}

        {view.partner && (
          <>
            <div
              className="card"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                border: "2px solid #E8697D",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div
                  className={petClass(pet.species, 3)}
                  role="img"
                  aria-label={`${pet.name} feliz`}
                  style={{ width: "56px", height: "47px", borderRadius: "10px", flexShrink: 0 }}
                />
                <div style={{ fontWeight: 800, fontSize: "15px" }}>{partner} respondió</div>
              </div>
              <div style={{ fontSize: "15px", lineHeight: 1.45 }}>«{view.partner.body}»</div>
              <div style={{ display: "flex", gap: "8px" }} role="group" aria-label="Reaccionar">
                {REACTIONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    className="pill"
                    aria-pressed={reaction === r}
                    onClick={() => react(r)}
                    style={{
                      fontSize: "18px",
                      borderColor: reaction === r ? "#A03A69" : "#E3D3CC",
                      background: reaction === r ? "#F7D5DC" : "#FFFFFF",
                    }}
                  >
                    {r}
                  </button>
                ))}
              </div>
              {!commenting && (
                <button type="button" className="pill" onClick={() => setCommenting(true)}>
                  {savedComment ? `Tu comentario: «${savedComment}» · editar` : "Comentar"}
                </button>
              )}
              {commenting && (
                <div style={{ display: "flex", gap: "8px" }}>
                  <input
                    className="field"
                    style={{ height: "44px", padding: "0 14px" }}
                    maxLength={200}
                    aria-label="Comentario"
                    placeholder="Escribe un comentario…"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                  <button
                    type="button"
                    className="primary"
                    style={{ minHeight: "44px", padding: "0 16px", fontSize: "14px" }}
                    onClick={saveComment}
                    disabled={pending}
                  >
                    Guardar
                  </button>
                </div>
              )}
            </div>
            <div style={{ textAlign: "center", fontWeight: 800, color: "#A03A69" }}>
              Racha de {plural(streak, "día", "días")} · {pet.name} está en el nivel {pet.level}
            </div>
          </>
        )}

        <Link
          href="/coincidencias"
          className="card"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "8px",
            textDecoration: "none",
            color: "#3B2220",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span
              style={{
                fontFamily: "var(--font-fredoka), sans-serif",
                fontWeight: 600,
                fontSize: "17px",
              }}
            >
              Coincidencias de la semana
            </span>
            <span style={{ fontSize: "13px", fontWeight: 800, color: "#A03A69" }}>
              {plans.answered < plans.total ? "Responder ›" : "Ver ›"}
            </span>
          </div>
          <div className="tiny">Solo aparecen los planes en los que los dos dijeron sí.</div>
          {plans.matches.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {plans.matches.map((m) => (
                <span key={m} className="chip">
                  {m}
                </span>
              ))}
            </div>
          )}
        </Link>

        <BottomNav active="/pregunta" style={{ marginTop: "auto" }} />
      </div>
    </>
  );
}
