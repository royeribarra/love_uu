import type { Metadata } from "next";
import Link from "next/link";
import { deleteAccountAction } from "@/app/(app)/cuenta/acciones";
import { CONFIRM_WORD } from "@/lib/constants";
import { requireAccount } from "@/lib/session";
import { firstName } from "@/lib/ui";

export const metadata: Metadata = { title: "Borrar mi cuenta · Love uu" };

const styles = `
.row{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.45}
.dot{flex-shrink:0;width:8px;height:8px;border-radius:50%;background:#A33A2E;margin-top:7px}
.btn{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:999px;font-weight:800;font-size:16px;text-decoration:none}
`;

export default async function Page({ searchParams }: PageProps<"/borrar-cuenta">) {
  const state = await requireAccount();
  const sp = await searchParams;
  const status = state.couple?.status;
  const partner = firstName(state.partner?.name);
  return (
    <>
      <style>{styles}</style>
      <form
        action={deleteAccountAction}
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
          href="/ajustes"
          style={{
            alignSelf: "flex-start",
            minHeight: "44px",
            display: "flex",
            alignItems: "center",
            fontWeight: 800,
            textDecoration: "none",
          }}
        >
          ‹ Ajustes
        </Link>
        <div>
          <h1
            style={{
              margin: 0,
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: 700,
              fontSize: "28px",
              lineHeight: 1.1,
            }}
          >
            Borrar mi cuenta
          </h1>
          <p style={{ margin: "6px 0 0", fontSize: "14px", color: "#7A5A55" }}>
            No se puede deshacer. Antes puedes{" "}
            <a href="/api/mis-datos" download style={{ fontWeight: 800 }}>
              descargar tus datos
            </a>
            .
          </p>
        </div>
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: "20px",
            padding: "16px",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          <div
            style={{
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: 600,
              fontSize: "18px",
            }}
          >
            Qué se borra
          </div>
          <div className="row">
            <span className="dot" />
            Tu perfil, tu ánimo, tu diario, tu conversación con el coach y tus fechas de ciclo.
          </div>
          <div className="row">
            <span className="dot" />
            Todo lo que subiste: fotos, recuerdos y los mensajes que enviaste.
          </div>
          {status === "active" && (
            <div className="row">
              <span className="dot" />
              El espacio con {partner} se cierra y recibe el aviso cuidadoso.
            </div>
          )}
          <div className="row">
            <span className="dot" />
            Los créditos y la membresía son del espacio de pareja, así que no se pierden para la
            otra persona. Guardamos el registro de tus pagos porque es un registro contable, sin tu
            nombre.
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label htmlFor="confirmar" style={{ fontSize: "13px", fontWeight: 700 }}>
            Escribe {CONFIRM_WORD} para confirmar
          </label>
          <input
            id="confirmar"
            name="confirm"
            autoComplete="off"
            autoCapitalize="characters"
            placeholder={CONFIRM_WORD}
            required
            style={{
              height: "52px",
              borderRadius: "14px",
              border: "1px solid #E3D3CC",
              background: "#FFFFFF",
              padding: "0 14px",
              fontFamily: "inherit",
              fontSize: "16px",
              color: "#3B2220",
              boxSizing: "border-box",
            }}
          />
          {sp.error === "confirm" && (
            <div role="alert" style={{ fontWeight: 700, color: "#A33A2E" }}>
              Escribe {CONFIRM_WORD} para confirmar.
            </div>
          )}
        </div>
        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "10px" }}>
          <button
            type="submit"
            className="btn"
            style={{
              background: "#A33A2E",
              color: "#FFFFFF",
              border: "none",
              fontFamily: "inherit",
              cursor: "pointer",
            }}
          >
            Borrar mi cuenta para siempre
          </button>
          <Link
            className="btn"
            href="/ajustes"
            style={{ background: "transparent", color: "#3B2220", border: "1px solid #E3D3CC" }}
          >
            Cancelar
          </Link>
        </div>
      </form>
    </>
  );
}
