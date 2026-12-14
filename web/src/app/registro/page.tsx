import { redirect } from "next/navigation";
import { signInFake, signInWithGoogle } from "@/app/actions";
import { auth } from "@/auth";
import { getDb } from "@/db";
import { getFlowState } from "@/lib/couple";
import { fakeAuthEnabled, googleAuthEnabled } from "@/lib/flags";
import { safePath } from "@/lib/session";
import { isDisabledUser } from "@/lib/account-status";
import { AnnounceSignOut } from "@/components/SessionWatch";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Registro · Love uu" };

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.dog{background-image:url(/mascota-perro.webp);background-size:300% 200%;background-repeat:no-repeat;background-color:#FFFFFF;background-position:0% 0%}
.cat{background-image:url(/mascota-gato.webp);background-size:300% 200%;background-repeat:no-repeat;background-color:#FFFFFF;background-position:0% 0%}
.btn{display:flex;align-items:center;justify-content:center;gap:10px;min-height:52px;border-radius:999px;font-weight:800;font-size:16px;text-decoration:none}
`;

export default async function Page({ searchParams }: PageProps<"/registro">) {
  const { callbackUrl: raw, salio, entrar, error, cuenta } = await searchParams;
  // Con Google, entrar y crear la cuenta es el mismo botón: si ya existe, entra a su espacio.
  const signIn = entrar === "1";
  const callbackUrl = safePath(typeof raw === "string" ? raw : null);
  const session = await auth();
  if (session?.user?.id && (await getFlowState(await getDb(), session.user.id)))
    redirect(callbackUrl ?? "/continuar");
  // Desactivada por el equipo: al intentar entrar, o si tenía la sesión abierta.
  const disabled =
    cuenta === "desactivada" ||
    (!!session?.user?.id && (await isDisabledUser(await getDb(), session.user.id)));
  const support = process.env.SUPPORT_EMAIL;

  return (
    <>
      {salio && <AnnounceSignOut />}
      <style>{styles}</style>
      <div
        style={{
          width: "100%",
          minHeight: "100dvh",
          boxSizing: "border-box",
          padding: "40px 20px 24px",
          background: "#F5EEEA",
          fontFamily: "var(--font-nunito), sans-serif",
          color: "#3B2220",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
        }}
      >
        <div style={{ fontSize: "12px", fontWeight: "800", color: "#7A5A55", textAlign: "right" }}>
          {signIn ? "Iniciar sesión" : "Paso 1 de 4"}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "10px",
            marginTop: "12px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "700",
              fontSize: "64px",
              letterSpacing: "-0.03em",
              lineHeight: "1",
              color: "#A03A69",
            }}
          >
            love u
            <svg
              width="20"
              height="18"
              viewBox="0 0 20 18"
              aria-hidden="true"
              style={{ margin: "0 4px" }}
            >
              <path
                d="M10 17.5C10 17.5 0.5 11.5 0.5 5.6C0.5 2.6 2.9 0.5 5.6 0.5C7.5 0.5 9.1 1.6 10 3.2C10.9 1.6 12.5 0.5 14.4 0.5C17.1 0.5 19.5 2.6 19.5 5.6C19.5 11.5 10 17.5 10 17.5Z"
                fill="#E8697D"
              ></path>
            </svg>
            u
          </div>
          <div
            style={{
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "600",
              fontSize: "20px",
              textAlign: "center",
            }}
          >
            Un espacio privado para dos
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: "12px" }}>
          <div
            className="dog"
            role="img"
            aria-label="Perrito saludando"
            style={{ width: "140px", height: "118px", borderRadius: "20px" }}
          ></div>
          <div
            className="cat"
            role="img"
            aria-label="Gatito saludando"
            style={{ width: "140px", height: "118px", borderRadius: "20px" }}
          ></div>
        </div>
        <p
          style={{
            margin: "0",
            textAlign: "center",
            fontSize: "15px",
            lineHeight: "1.5",
            color: "#7A5A55",
          }}
        >
          {disabled
            ? `Tu cuenta está desactivada.${support ? ` Si crees que es un error, escríbenos a ${support}.` : ""}`
            : error === "AccessDenied"
              ? "No pudimos entrar con esa cuenta de Google. Usa una cuenta con el correo verificado."
              : error
                ? "No se pudo completar el inicio de sesión. Inténtalo de nuevo: ya lo dejamos listo."
                : signIn
                  ? "Qué bueno verte de nuevo. Entra con la misma cuenta de Google con la que te registraste."
                  : "Una pregunta al día, zumbidos que se sienten y sus recuerdos, solo para ustedes."}
        </p>
        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "12px" }}>
          {fakeAuthEnabled && (
            <form
              action={signInFake}
              style={{
                background: "#E6DAD3",
                borderRadius: "20px",
                padding: "14px",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
              }}
            >
              <input type="hidden" name="callbackUrl" value={callbackUrl ?? ""} />
              <div style={{ fontSize: "12px", fontWeight: 800, letterSpacing: "0.08em" }}>
                MODO DE PRUEBA · SIN GOOGLE
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  name="name"
                  placeholder="Tu nombre"
                  maxLength={40}
                  aria-label="Nombre de prueba"
                  style={{
                    flex: 1,
                    minWidth: 0,
                    height: "48px",
                    borderRadius: "14px",
                    border: "1px solid #E3D3CC",
                    padding: "0 14px",
                    fontSize: "16px",
                    fontFamily: "inherit",
                  }}
                />
                <button
                  type="submit"
                  className="btn"
                  style={{
                    background: "#A03A69",
                    color: "#FFFFFF",
                    border: "none",
                    padding: "0 18px",
                    fontFamily: "inherit",
                    cursor: "pointer",
                  }}
                >
                  Entrar
                </button>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                {["Luis", "Ana"].map((n) => (
                  <button
                    key={n}
                    type="submit"
                    name="quick"
                    value={n}
                    className="btn"
                    style={{
                      flex: 1,
                      background: "#FFFFFF",
                      color: "#3B2220",
                      border: "1px solid #E3D3CC",
                      fontFamily: "inherit",
                      cursor: "pointer",
                    }}
                  >
                    Entrar como {n}
                  </button>
                ))}
              </div>
            </form>
          )}
          {(googleAuthEnabled || !fakeAuthEnabled) && (
            <form action={signInWithGoogle} style={{ display: "flex", flexDirection: "column" }}>
              <input type="hidden" name="callbackUrl" value={callbackUrl ?? ""} />
              <button
                type="submit"
                className="btn"
                style={{
                  background: "#FFFFFF",
                  color: "#3B2220",
                  border: "1px solid #E3D3CC",
                  fontFamily: "inherit",
                  cursor: "pointer",
                }}
              >
                {signIn ? "Entrar con Google" : "Continuar con Google"}
              </button>
            </form>
          )}
        </div>
        <p
          style={{
            margin: "0",
            textAlign: "center",
            fontSize: "12px",
            lineHeight: "1.45",
            color: "#7A5A55",
          }}
        >
          {"Al continuar aceptas los "}
          <a href="/terminos">Términos</a>
          {" y la "}
          <a href="/privacidad">Política de privacidad</a>.
        </p>
      </div>
    </>
  );
}

export const dynamic = "force-dynamic"; // depende de la sesión: no se genera al compilar
