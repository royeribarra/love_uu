import type { Metadata } from "next";
import { markNoticeSeenAction } from "@/app/(app)/modo-yo/acciones";
import { Helpline, Logo, ModoYoShell, MODO_YO_CSS } from "@/components/ModoYo";
import { requireClosedNotice } from "@/lib/session";
import { firstName } from "@/lib/ui";

export const metadata: Metadata = { title: "Un aviso para ti · Love uu" };

const styles = `${MODO_YO_CSS}
.row{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.45}
.dot{flex-shrink:0;width:8px;height:8px;border-radius:50%;background:#4F8590;margin-top:7px}
`;

export default async function Page() {
  const state = await requireClosedNotice();
  const closedByMe = state.couple!.closedBy === state.user.id;
  const who = closedByMe ? "Tú" : firstName(state.partner?.name, "Tu pareja");
  const message = state.couple!.farewellMessage;

  return (
    <>
      <style>{styles}</style>
      <ModoYoShell gap={16} pad="40px 20px 24px">
        <Logo />
        <div>
          <h1 className="h1">
            {closedByMe ? "Cerraste el espacio compartido" : `${who} cerró su espacio compartido`}
          </h1>
          <p style={{ margin: "8px 0 0", fontSize: "15px", lineHeight: 1.5, color: "#5F6A6D" }}>
            Sabemos que esto puede doler. Tómate tu tiempo, no tienes que hacer nada ahora.
          </p>
        </div>

        {message && !closedByMe && (
          <div className="card" style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <div className="tiny" style={{ fontWeight: 800 }}>
              {who} dejó un mensaje
            </div>
            <div style={{ fontSize: "16px", lineHeight: 1.5 }}>«{message}»</div>
            <div className="tiny">Puedes leerlo cuando quieras. No se puede responder.</div>
          </div>
        )}

        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <div
            style={{
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: 600,
              fontSize: "18px",
            }}
          >
            Qué pasa ahora
          </div>
          <div className="row">
            <span className="dot" />
            Los recuerdos de los dos quedan guardados en una cápsula cerrada por 30 días.
          </div>
          <div className="row">
            <span className="dot" />
            Nadie puede verlos mientras esté cerrada, ni tú ni{" "}
            {who === "Tú" ? "la otra persona" : who === "Tu pareja" ? "tu pareja" : who}.
          </div>
          <div className="row">
            <span className="dot" />
            Si los dos quieren volver, se reabre todo tal como estaba.
          </div>
          <div className="row">
            <span className="dot" />
            Mientras tanto tienes Modo yo: un espacio solo tuyo, con un día a la vez.
          </div>
        </div>

        <Helpline strong />

        <form action={markNoticeSeenAction} style={{ marginTop: "auto", display: "flex" }}>
          <button type="submit" className="pill main" style={{ flex: 1, minHeight: "52px" }}>
            Ir a Modo yo
          </button>
        </form>
      </ModoYoShell>
    </>
  );
}
