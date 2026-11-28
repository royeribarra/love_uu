import type { Metadata } from "next";
import Link from "next/link";
import { closeSpaceAction } from "@/app/(app)/modo-yo/acciones";
import { MAX_FAREWELL } from "@/lib/closing";
import { requireReady } from "@/lib/session";
import { firstName } from "@/lib/ui";

export const metadata: Metadata = { title: "Cerrar el espacio · Love uu" };

const styles = `
.row{display:flex;gap:12px;align-items:flex-start;font-size:15px;line-height:1.45}
.dot{flex-shrink:0;width:10px;height:10px;border-radius:50%;background:#7A5A55;margin-top:7px}
`;

export default async function Page() {
  const state = await requireReady();
  const partner = firstName(state.partner?.name);
  return (
    <>
      <style>{styles}</style>
      <form
        action={closeSpaceAction}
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
            ¿Quieres cerrar este espacio?
          </h1>
          <p style={{ margin: "6px 0 0", fontSize: "14px", color: "#7A5A55" }}>
            No necesitas el permiso de nadie para hacerlo.
          </p>
        </div>
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: "20px",
            padding: "16px",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <div
            style={{
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: 600,
              fontSize: "18px",
            }}
          >
            Esto pasará al cerrar
          </div>
          <div className="row">
            <span className="dot" />
            Se apagan al instante los zumbidos, el chat, el ánimo y el modo cuidados.
          </div>
          <div className="row">
            <span className="dot" />
            Los recuerdos quedan en una cápsula cerrada por 30 días: nadie puede verlos, ni tú ni{" "}
            {partner}. Si los dos quieren volver, se reabre todo tal como estaba.
          </div>
          <div className="row">
            <span className="dot" />
            Al día 30 se archivan por 2 años. Solo recuperas lo que subiste tú, con una solicitud
            formal.
          </div>
          <div className="row">
            <span className="dot" />
            Tú y {partner} entran a Modo yo, un espacio solo para cada quien. {partner} recibirá un
            aviso cuidadoso.
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label htmlFor="farewell" style={{ fontSize: "13px", fontWeight: 700 }}>
            Mensaje de despedida (opcional)
          </label>
          <textarea
            id="farewell"
            name="farewell"
            rows={3}
            maxLength={MAX_FAREWELL}
            placeholder="Si quieres, deja unas palabras…"
            style={{
              borderRadius: "16px",
              border: "1px solid #E3D3CC",
              background: "#FFFFFF",
              padding: "12px 14px",
              fontFamily: "inherit",
              fontSize: "16px",
              color: "#3B2220",
              resize: "none",
              boxSizing: "border-box",
            }}
          />
          <div style={{ fontSize: "12px", color: "#7A5A55" }}>
            {partner} podrá leerlo, pero no responderlo.
          </div>
        </div>
        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "10px" }}>
          <button
            type="submit"
            style={{
              minHeight: "52px",
              borderRadius: "999px",
              border: "none",
              background: "#3B2220",
              color: "#F5EEEA",
              fontFamily: "inherit",
              fontWeight: 800,
              fontSize: "16px",
              cursor: "pointer",
            }}
          >
            Cerrar espacio
          </button>
          <Link
            href="/ajustes"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              minHeight: "52px",
              borderRadius: "999px",
              border: "1px solid #E3D3CC",
              color: "#3B2220",
              fontWeight: 800,
              textDecoration: "none",
            }}
          >
            Volver
          </Link>
        </div>
      </form>
    </>
  );
}
