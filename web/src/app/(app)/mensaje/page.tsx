import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Back, Helpline, MODO_YO_CSS, ModoYoShell } from "@/components/ModoYo";
import { longDateEs } from "@/lib/dates";
import { requireModoYo } from "@/lib/session";
import { firstName } from "@/lib/ui";

export const metadata: Metadata = { title: "Su mensaje · Love uu" };

/** El mensaje de despedida, para volver a leerlo desde Modo yo (solo quien no cerró). */
export default async function Page() {
  const state = await requireModoYo();
  const couple = state.couple!;
  const message = couple.farewellMessage;
  if (!message || couple.closedBy === state.user.id) redirect("/modo-yo");
  const who = firstName(state.partner?.name, "Tu pareja");
  const when = couple.closedAt ? longDateEs(couple.closedAt.toISOString().slice(0, 10)) : null;

  return (
    <>
      <style>{MODO_YO_CSS}</style>
      <ModoYoShell gap={14} pad="28px 20px 24px">
        <Back href="/modo-yo">Modo yo</Back>
        <h1 className="h1">{who} te dejó un mensaje</h1>
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <div style={{ fontSize: "18px", lineHeight: 1.55 }}>«{message}»</div>
          <div className="tiny">
            {when ? `Lo escribió el ${when.toLowerCase()}, al cerrar su espacio. ` : ""}No se puede
            responder.
          </div>
        </div>
        <p style={{ margin: 0, fontSize: "14px", lineHeight: 1.5, color: "#5F6A6D" }}>
          Puedes volver a leerlo cuando quieras. Si hoy no es el día, también está bien.
        </p>
        <div style={{ marginTop: "auto" }}>
          <Helpline />
        </div>
        <Link
          href="/modo-yo"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "52px",
            borderRadius: "999px",
            background: "#24464F",
            color: "#FFFFFF",
            fontWeight: 800,
            fontSize: "16px",
            textDecoration: "none",
          }}
        >
          Volver a Modo yo
        </Link>
      </ModoYoShell>
    </>
  );
}
