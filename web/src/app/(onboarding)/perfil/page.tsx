import type { Metadata } from "next";
import { SexoField } from "@/components/Sexo";
import { saveProfile } from "@/app/actions";
import { requireStep, safePath } from "@/lib/session";
import { todayLima } from "@/lib/dates";

export const metadata: Metadata = { title: "Tu perfil · Love uu" };

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.f{display:flex;flex-direction:column;gap:6px}
.f label{font-size:13px;font-weight:700}
.f input{height:52px;border-radius:14px;border:1px solid #E3D3CC;background:#FFFFFF;padding:0 14px;font-family:var(--font-nunito),sans-serif;font-size:16px;color:#3B2220;box-sizing:border-box}
.hint{font-size:12px;color:#7A5A55}
`;

const ERRORS: Record<string, string> = {
  datos: "Revisa tu nombre y tu cumpleaños.",
  edad: "Love uu es para mayores de 18 años.",
  fecha: "Elige una fecha válida, que no sea futura.",
};

export default async function Page({ searchParams }: PageProps<"/perfil">) {
  const state = await requireStep("/perfil");
  const sp = await searchParams;
  const next = safePath(typeof sp.next === "string" ? sp.next : null);
  const error = typeof sp.error === "string" ? ERRORS[sp.error] : undefined;
  const joining = next !== null; // viene de una invitación: el espacio ya existe
  const today = todayLima();

  return (
    <>
      <style>{styles}</style>
      <form
        action={saveProfile}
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
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span />
          <div style={{ fontSize: "12px", fontWeight: "800", color: "#7A5A55" }}>
            Pasos 2 a 4 de 7
          </div>
        </div>
        <div style={{ display: "flex", gap: "6px" }} aria-hidden="true">
          <i
            style={{
              display: "block",
              flex: "1 1 0",
              height: "6px",
              borderRadius: "3px",
              background: "#A03A69",
            }}
          ></i>
          <i
            style={{
              display: "block",
              flex: "1 1 0",
              height: "6px",
              borderRadius: "3px",
              background: "#A03A69",
            }}
          ></i>
          <i
            style={{
              display: "block",
              flex: "1 1 0",
              height: "6px",
              borderRadius: "3px",
              background: "#A03A69",
            }}
          ></i>
          <i
            style={{
              display: "block",
              flex: "1 1 0",
              height: "6px",
              borderRadius: "3px",
              background: "#A03A69",
            }}
          ></i>
          <i
            style={{
              display: "block",
              flex: "1 1 0",
              height: "6px",
              borderRadius: "3px",
              background: "#E3D3CC",
            }}
          ></i>
          <i
            style={{
              display: "block",
              flex: "1 1 0",
              height: "6px",
              borderRadius: "3px",
              background: "#E3D3CC",
            }}
          ></i>
          <i
            style={{
              display: "block",
              flex: "1 1 0",
              height: "6px",
              borderRadius: "3px",
              background: "#E3D3CC",
            }}
          ></i>
        </div>
        <div>
          <h1
            style={{
              margin: "0",
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "700",
              fontSize: "30px",
              lineHeight: "1.05",
            }}
          >
            Cuéntanos de ti
          </h1>
          <p style={{ margin: "6px 0 0", fontSize: "14px", color: "#7A5A55" }}>
            Solo tu pareja verá estos datos.
          </p>
        </div>
        {next && <input type="hidden" name="next" value={next} />}
        {error && (
          <div
            role="alert"
            style={{
              background: "#F7D5DC",
              borderRadius: "14px",
              padding: "10px 14px",
              fontWeight: 700,
              fontSize: "14px",
            }}
          >
            {error}
          </div>
        )}
        <div className="f">
          <label htmlFor="nombre">¿Cómo te llamamos?</label>
          <input
            id="nombre"
            name="name"
            type="text"
            required
            maxLength={40}
            defaultValue={state.user.name}
          />
        </div>
        <div className="f">
          <label htmlFor="cumple">Tu cumpleaños</label>
          <input
            id="cumple"
            name="birthDate"
            type="date"
            required
            max={today}
            defaultValue={state.user.birthDate ?? ""}
          />
          <div className="hint">Le avisamos a tu pareja unos días antes.</div>
        </div>
        <SexoField />
        {!joining && (
          <div
            style={{
              background: "#E6DAD3",
              borderRadius: "20px",
              padding: "16px",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            <label
              htmlFor="desde"
              style={{
                fontFamily: "var(--font-fredoka), sans-serif",
                fontWeight: "600",
                fontSize: "19px",
              }}
            >
              ¿Desde cuándo están juntos?
            </label>
            <input
              id="desde"
              name="startedOn"
              type="date"
              required
              max={today}
              defaultValue={state.couple?.startedOn ?? ""}
              style={{
                height: "52px",
                borderRadius: "14px",
                border: "1px solid #E3D3CC",
                background: "#FFFFFF",
                padding: "0 14px",
                fontFamily: "var(--font-nunito), sans-serif",
                fontSize: "16px",
                color: "#3B2220",
                boxSizing: "border-box",
              }}
            />
            <div className="hint" style={{ color: "#3B2220" }}>
              Con esta fecha calculamos su contador y sus mesiversarios. Tu pareja puede corregirla.
            </div>
          </div>
        )}
        <button
          type="submit"
          style={{
            border: "none",
            fontFamily: "inherit",
            cursor: "pointer",
            marginTop: "auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "52px",
            borderRadius: "999px",
            background: "#A03A69",
            color: "#FFFFFF",
            fontWeight: "800",
            fontSize: "16px",
            textDecoration: "none",
          }}
        >
          Continuar
        </button>
      </form>
    </>
  );
}
