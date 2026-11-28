import type { Metadata } from "next";
import Link from "next/link";
import { petClass, PET_CSS, firstName } from "@/lib/ui";
import { requireReady } from "@/lib/session";

export const metadata: Metadata = { title: "Foto no permitida · Love uu" };

const styles = `${PET_CSS}
.row{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.45}
.dot{flex-shrink:0;width:8px;height:8px;border-radius:50%;background:#A03A69;margin-top:7px}
.btn{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:999px;font-weight:800;font-size:16px;text-decoration:none}
`;

export default async function Page({ searchParams }: PageProps<"/foto-rechazada">) {
  const state = await requireReady();
  const sp = await searchParams;
  const n = Math.min(10, Math.max(1, Number(sp.n) || 1));
  const saved = sp.guardada === "1";
  const partner = firstName(state.partner?.name);
  const support = process.env.SUPPORT_EMAIL;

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
          gap: "18px",
        }}
      >
        <Link
          href="/nuevo-recuerdo"
          style={{
            alignSelf: "flex-start",
            minHeight: "44px",
            display: "flex",
            alignItems: "center",
            fontWeight: 800,
            textDecoration: "none",
          }}
        >
          ‹ Nuevo recuerdo
        </Link>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "12px",
            textAlign: "center",
          }}
        >
          <div
            className={petClass(state.pet?.species ?? "dog", 6)}
            role="img"
            aria-label="Tu mascota pensativa"
            style={{ width: "150px", height: "126px", borderRadius: "22px" }}
          />
          <h1
            style={{
              margin: 0,
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: 700,
              fontSize: "28px",
              lineHeight: 1.1,
            }}
          >
            {n === 1 ? "Una foto no se pudo subir" : `${n} fotos no se pudieron subir`}
          </h1>
          <p style={{ margin: 0, fontSize: "15px", lineHeight: 1.5 }}>
            La revisión automática detectó desnudez o contenido sexual, que no está permitido en
            Love uu.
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
          <div className="row">
            <span className="dot" />
            {n === 1 ? "La foto no se guardó" : "Las fotos no se guardaron"} y nadie{" "}
            {n === 1 ? "la vio" : "las vio"}, ni siquiera {partner}.
          </div>
          {saved && (
            <div className="row">
              <span className="dot" />
              Las demás fotos de este recuerdo sí se subieron.
            </div>
          )}
          <div className="row">
            <span className="dot" />
            Esta regla existe para protegerlos a los dos.
          </div>
        </div>
        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "10px" }}>
          <Link
            className="btn"
            href={saved ? "/recuerdos" : "/nuevo-recuerdo"}
            style={{ background: "#A03A69", color: "#FFFFFF" }}
          >
            {saved ? "Ver mis recuerdos" : "Elegir otra foto"}
          </Link>
          {support && (
            <a
              className="btn"
              href={`mailto:${support}?subject=${encodeURIComponent("Creo que una foto se rechazó por error")}`}
              style={{ background: "transparent", color: "#3B2220", border: "1px solid #E3D3CC" }}
            >
              Creo que es un error
            </a>
          )}
          <div style={{ fontSize: "12px", textAlign: "center", color: "#7A5A55" }}>
            Para proteger su privacidad, no guardamos las fotos rechazadas.
            {support ? " Si crees que fue un error, escríbenos." : ""}
          </div>
        </div>
      </div>
    </>
  );
}
