import Link from "next/link";
import { EntrarConGoogle } from "@/components/EntrarConGoogle";
import { PET_CSS } from "@/lib/ui";

/**
 * Landing de venta: lo primero que ve quien entra a Love uu sin sesión. Cuenta qué se puede
 * hacer, en qué se diferencia de otras apps y cuánto cuesta, e invita a registrarse.
 * Todo es estático; los botones llevan a /registro, salvo «Iniciar sesión», que va directo a
 * Google (EntrarConGoogle).
 */

const styles = `${PET_CSS}
html{scroll-behavior:smooth}
body{margin:0}
.lp a{color:#A03A69}
.lp .btn{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:999px;font-weight:800;font-size:16px;text-decoration:none;background:#A03A69;color:#FFFFFF}
.lp .h2{margin:0;font-family:var(--font-fredoka),sans-serif;font-weight:700;font-size:24px;line-height:1.15}
.lp .kick{font-size:12px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#A03A69}
.lp section{scroll-margin-top:120px}
.lp .feat{background:#FFFFFF;border-radius:20px;padding:14px 16px;display:flex;gap:12px;align-items:flex-start}
.lp .feat .ico{width:40px;height:40px;border-radius:12px;background:#F7D5DC;display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0}
.lp .feat b{display:block;font-size:15px}
.lp .feat span{display:block;font-size:13px;line-height:1.45;color:#7A5A55}
.lp .step{display:flex;gap:12px;align-items:center}
.lp .step .n{width:34px;height:34px;border-radius:50%;background:#A03A69;color:#FFFFFF;font-family:var(--font-fredoka),sans-serif;font-weight:700;font-size:17px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.lp .step small{display:block;font-size:13px;color:#7A5A55}
.lp .cmp{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) minmax(0,1fr);font-size:13px;line-height:1.35}
.lp .cmp [role=cell],.lp .cmp [role=columnheader]{padding:10px 8px;border-top:1px solid #EFE4DF}
.lp .cmp .hd{border-top:none;font-weight:800;font-size:12px;text-align:center}
.lp .cmp .us{background:#FBEFF2;text-align:center;font-weight:800;color:#A03A69}
.lp .cmp .them{text-align:center;color:#7A5A55}
.lp .faq{background:#FFFFFF;border-radius:16px;padding:12px 14px}
.lp .faq b{display:block;font-size:14px}
.lp .faq span{display:block;font-size:13px;line-height:1.45;color:#7A5A55}
.lp .menu{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:2px;margin:10px 16px 12px;padding:4px;background:#FFFFFF;border-radius:999px;box-shadow:0 2px 8px rgba(59,34,32,0.08)}
.lp .menu a{display:flex;align-items:center;justify-content:center;min-height:36px;border-radius:999px;font-size:13px;font-weight:800;color:#3B2220;text-decoration:none}
.lp .menu a:hover,.lp .menu a:focus-visible{background:#F7D5DC;color:#A03A69}
`;

const FEATURES = [
  [
    "💬",
    "Pregunta del día",
    "Cada día una pregunta nueva. Ven la respuesta del otro solo cuando los dos respondieron.",
  ],
  [
    "🐶",
    "Una mascota de los dos",
    "La alimentan, juegan y la bañan entre los dos. Si responden juntos, su racha crece.",
  ],
  [
    "📸",
    "Sus recuerdos",
    "Fotos y momentos en una línea del tiempo que empieza el día que se conocieron.",
  ],
  [
    "📅",
    "Nuestras fechas",
    "Mesarios, aniversarios y cumpleaños, con aviso unos días antes. Nunca más un olvido.",
  ],
  [
    "🎡",
    "Nuestros planes",
    "Eligen planes por separado y ven en cuáles coinciden. ¿Indecisos? La ruleta elige por ustedes.",
  ],
  [
    "💗",
    "Zumbidos y ánimo",
    "Un «te pienso» con un toque, y avisar cuando necesitas mimos sin tener que explicarlo.",
  ],
  [
    "💌",
    "Conóceme y lenguaje del amor",
    "Descubran cómo le gusta al otro recibir cariño, con un test de 5 minutos.",
  ],
] as const;

const COMPARE = [
  ["En español de verdad", "✓ Hecha en Perú", "Traducidas del inglés"],
  ["Fechas de aquí", "✓ Feriados del Perú y mesarios", "Fechas de otro país"],
  ["Cómo pagas", "✓ Con Yape", "Tarjeta internacional"],
  ["Una suscripción", "✓ Uno paga, los dos disfrutan", "Muchas veces, cada uno"],
  ["Cobros automáticos", "✓ Nunca: pagas cuando quieres", "Se renueva solo"],
  ["Mascota de los dos", "✓ La cuidan juntos", "—"],
  ["Si terminan", "✓ Modo yo te acompaña", "Se borra todo"],
] as const;

const PRIVACY = [
  ["🔒", "Sus fotos son solo de ustedes", "Nadie más las ve. Ni otros usuarios, ni anuncios."],
  [
    "🙈",
    "Tu ánimo y tu ciclo, si tú quieres",
    "Todo lo personal está apagado hasta que tú lo activas.",
  ],
  ["📦", "Tus datos, tuyos", "Puedes descargarlos o borrar tu cuenta cuando quieras."],
] as const;

const FAQ = [
  [
    "¿Mi pareja tiene que crear una cuenta?",
    "Sí, cada uno tiene la suya. Le mandas una invitación y se unen a su espacio.",
  ],
  [
    "¿Tengo que descargar algo?",
    "No. Se abre en el navegador y la puedes agregar a la pantalla de inicio de tu celular.",
  ],
  [
    "¿Qué pasa si terminamos?",
    "Sus recuerdos se guardan en una cápsula cerrada y cada uno decide qué hacer. Mientras, el Modo yo te acompaña.",
  ],
  [
    "¿Puedo usarla si aún no tengo pareja en la app?",
    "Sí. Puedes explorar y armar tu perfil mientras tu pareja se une.",
  ],
] as const;

function Logo() {
  return (
    <div
      aria-label="Love uu"
      style={{
        display: "flex",
        alignItems: "baseline",
        fontFamily: "var(--font-fredoka), sans-serif",
        fontWeight: 700,
        fontSize: "26px",
        letterSpacing: "-0.03em",
        color: "#A03A69",
      }}
    >
      love u
      <svg width="9" height="8" viewBox="0 0 20 18" aria-hidden="true" style={{ margin: "0 2px" }}>
        <path
          d="M10 17.5C10 17.5 0.5 11.5 0.5 5.6C0.5 2.6 2.9 0.5 5.6 0.5C7.5 0.5 9.1 1.6 10 3.2C10.9 1.6 12.5 0.5 14.4 0.5C17.1 0.5 19.5 2.6 19.5 5.6C19.5 11.5 10 17.5 10 17.5Z"
          fill="#E8697D"
        />
      </svg>
      u
    </div>
  );
}

function Feat({ ico, title, text }: { ico: string; title: string; text: string }) {
  return (
    <div className="feat">
      <div className="ico" aria-hidden="true">
        {ico}
      </div>
      <div>
        <b>{title}</b>
        <span>{text}</span>
      </div>
    </div>
  );
}

const CTA = "Crear nuestro espacio gratis";
const pad = "28px 20px";
const col = { display: "flex", flexDirection: "column" } as const;

export function Landing() {
  return (
    <>
      <style>{styles}</style>
      <div
        className="lp"
        style={{
          minHeight: "100dvh",
          background: "#F5EEEA",
          fontFamily: "var(--font-nunito), sans-serif",
          color: "#3B2220",
        }}
      >
        <div style={{ maxWidth: "480px", margin: "0 auto" }}>
          {/* Barra con menú: queda fija arriba al bajar */}
          <header
            style={{
              position: "sticky",
              top: 0,
              zIndex: 2,
              background: "#F5EEEA",
              boxShadow: "0 6px 12px -8px rgba(59, 34, 32, 0.25)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "16px 20px 0",
              }}
            >
              <Logo />
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <EntrarConGoogle
                  style={{
                    fontWeight: 800,
                    fontSize: "13px",
                    color: "#3B2220",
                    textDecoration: "none",
                    minHeight: "40px",
                    padding: "0 8px",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  Iniciar sesión
                </EntrarConGoogle>
                <Link
                  href="/registro"
                  style={{
                    fontWeight: 800,
                    fontSize: "13px",
                    color: "#FFFFFF",
                    background: "#A03A69",
                    borderRadius: "999px",
                    textDecoration: "none",
                    minHeight: "40px",
                    padding: "0 16px",
                    display: "flex",
                    alignItems: "center",
                    boxShadow: "0 4px 12px rgba(160, 58, 105, 0.35)",
                  }}
                >
                  Registrarse
                </Link>
              </div>
            </div>
            <nav className="menu" aria-label="Secciones">
              <a href="#funciones">Funciones</a>
              <a href="#por-que">Por qué</a>
              <a href="#precio">Precio</a>
              <a href="#preguntas">Preguntas</a>
            </nav>
          </header>

          <main>
            {/* 1. Portada */}
            <section style={{ ...col, padding: "26px 20px 28px", gap: "14px" }}>
              <div className="kick">La app para parejas, hecha en Perú</div>
              <h1
                style={{
                  margin: 0,
                  fontFamily: "var(--font-fredoka), sans-serif",
                  fontWeight: 700,
                  fontSize: "36px",
                  lineHeight: 1.05,
                }}
              >
                Cuiden su amor un poquito cada día
              </h1>
              <p style={{ margin: 0, fontSize: "16px", lineHeight: 1.5, color: "#7A5A55" }}>
                Una pregunta al día, una mascota que cuidan entre los dos y todos sus recuerdos en
                un solo lugar. Solo para ustedes dos.
              </p>
              <div style={{ display: "flex", justifyContent: "center", padding: "6px 0" }}>
                <div
                  className="pet p1"
                  role="img"
                  aria-label="Perrito saludando"
                  style={{ width: "150px", height: "126px", borderRadius: "24px" }}
                />
              </div>
              <Link className="btn" href="/registro">
                {CTA}
              </Link>
              <div style={{ textAlign: "center", fontSize: "13px", color: "#7A5A55" }}>
                Gratis para siempre lo esencial · sin tarjeta
              </div>
            </section>

            {/* 2. Cómo funciona */}
            <section style={{ ...col, padding: pad, background: "#FFFFFF", gap: "14px" }}>
              <div className="kick">Cómo funciona</div>
              <h2 className="h2">Listos en 2 minutos</h2>
              {[
                ["Crea tu cuenta", "Con tu cuenta de Google, en un toque."],
                ["Invita a tu pareja", "Le llega tu invitación por WhatsApp."],
                ["Adopten su mascota", "Le ponen nombre y empiezan su racha."],
              ].map(([t, d], i) => (
                <div className="step" key={t}>
                  <div className="n">{i + 1}</div>
                  <div>
                    <b>{t}</b>
                    <small>{d}</small>
                  </div>
                </div>
              ))}
            </section>

            {/* 3. Funcionalidades */}
            <section id="funciones" style={{ ...col, padding: pad, gap: "10px" }}>
              <div className="kick">Lo que pueden hacer</div>
              <h2 className="h2" style={{ marginBottom: "4px" }}>
                Todo lo que una relación necesita, en una app
              </h2>
              {FEATURES.map(([ico, t, d]) => (
                <Feat key={t} ico={ico} title={t} text={d} />
              ))}
            </section>

            <div style={{ padding: "4px 20px 28px" }}>
              <Link className="btn" href="/registro">
                {CTA}
              </Link>
            </div>

            {/* 4. Diferenciales */}
            <section
              id="por-que"
              style={{ ...col, padding: pad, background: "#FFFFFF", gap: "14px" }}
            >
              <div className="kick">Por qué Love uu</div>
              <h2 className="h2">Hecha para parejas como ustedes</h2>
              <div
                className="cmp"
                role="table"
                aria-label="Love uu comparada con otras apps de pareja"
              >
                <div role="row" style={{ display: "contents" }}>
                  <div className="hd" role="columnheader" aria-label="Qué" />
                  <div
                    className="hd us"
                    role="columnheader"
                    style={{ borderRadius: "12px 12px 0 0" }}
                  >
                    Love uu
                  </div>
                  <div className="hd them" role="columnheader">
                    Otras apps
                  </div>
                </div>
                {COMPARE.map(([what, us, them], i) => (
                  <div role="row" style={{ display: "contents" }} key={what}>
                    <div role="cell">
                      <b>{what}</b>
                    </div>
                    <div
                      className="us"
                      role="cell"
                      style={
                        i === COMPARE.length - 1 ? { borderRadius: "0 0 12px 12px" } : undefined
                      }
                    >
                      {us}
                    </div>
                    <div className="them" role="cell">
                      {them}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: "12px", color: "#7A5A55" }}>
                Comparación con las apps de pareja más usadas en la región.
              </div>
            </section>

            {/* 5. Privacidad */}
            <section id="privacidad" style={{ ...col, padding: pad, gap: "12px" }}>
              <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
                <div style={{ flex: "1 1 0", minWidth: 0 }}>
                  <div className="kick">Privacidad</div>
                  <h2 className="h2" style={{ marginTop: "6px" }}>
                    Tú decides qué ve tu pareja
                  </h2>
                </div>
                <div
                  className="pet p6"
                  role="img"
                  aria-label="Perrito pensativo"
                  style={{ width: "96px", height: "81px", borderRadius: "18px", flexShrink: 0 }}
                />
              </div>
              {PRIVACY.map(([ico, t, d]) => (
                <Feat key={t} ico={ico} title={t} text={d} />
              ))}
            </section>

            <div style={{ padding: "4px 20px 28px" }}>
              <Link className="btn" href="/registro">
                {CTA}
              </Link>
            </div>

            {/* 6. Precio */}
            <section
              id="precio"
              style={{ ...col, padding: pad, background: "#FFFFFF", gap: "12px" }}
            >
              <div className="kick">Precio</div>
              <h2 className="h2">Gratis para empezar. Plus si quieren más.</h2>
              <div
                style={{
                  ...col,
                  border: "2px solid #E3D3CC",
                  borderRadius: "20px",
                  padding: "16px",
                  gap: "6px",
                }}
              >
                <div
                  style={{
                    fontFamily: "var(--font-fredoka), sans-serif",
                    fontWeight: 700,
                    fontSize: "20px",
                  }}
                >
                  Gratis
                </div>
                <div style={{ fontSize: "14px", lineHeight: 1.5 }}>
                  Pregunta del día, mascota, chat, recuerdos, fechas, planes y zumbidos. Para
                  siempre.
                </div>
              </div>
              <div
                style={{
                  ...col,
                  border: "2px solid #A03A69",
                  borderRadius: "20px",
                  padding: "16px",
                  gap: "6px",
                  background: "#FBEFF2",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-fredoka), sans-serif",
                      fontWeight: 700,
                      fontSize: "20px",
                      color: "#A03A69",
                    }}
                  >
                    Plus
                  </div>
                  <div style={{ fontWeight: 800 }}>S/ 11.90 al mes</div>
                </div>
                <div style={{ fontSize: "14px", lineHeight: 1.5 }}>
                  50 GB para sus recuerdos y 50 créditos de regalo al mes. Uno paga, los dos
                  disfrutan.
                </div>
                <div style={{ fontSize: "12px", color: "#7A5A55" }}>
                  O S/ 99.90 al año. Pagan con Yape, sin cobros automáticos.
                </div>
              </div>
            </section>

            {/* 7. Preguntas */}
            <section id="preguntas" style={{ ...col, padding: pad, gap: "10px" }}>
              <div className="kick">Preguntas frecuentes</div>
              {FAQ.map(([q, a]) => (
                <div className="faq" key={q}>
                  <b>{q}</b>
                  <span>{a}</span>
                </div>
              ))}
            </section>

            {/* 8. Cierre */}
            <section
              style={{
                ...col,
                padding: "32px 20px 40px",
                background: "#A03A69",
                color: "#FFFFFF",
                gap: "14px",
                alignItems: "center",
                textAlign: "center",
              }}
            >
              <div
                className="pet p4"
                role="img"
                aria-label="Perrito panza arriba pidiendo mimos"
                style={{ width: "110px", height: "92px", borderRadius: "20px" }}
              />
              <h2 className="h2" style={{ color: "#FFFFFF", fontSize: "28px" }}>
                Su espacio los está esperando
              </h2>
              <p style={{ margin: 0, fontSize: "15px", lineHeight: 1.5, color: "#F7D5DC" }}>
                Créenlo hoy y mañana ya tienen su primera pregunta.
              </p>
              <Link
                className="btn"
                href="/registro"
                style={{ background: "#FFFFFF", color: "#A03A69", width: "100%" }}
              >
                {CTA}
              </Link>
              <EntrarConGoogle
                style={{
                  color: "#FFFFFF",
                  fontWeight: 800,
                  fontSize: "14px",
                  minHeight: "44px",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                Ya tengo cuenta · Iniciar sesión
              </EntrarConGoogle>
              <div style={{ fontSize: "12px", color: "#F7D5DC" }}>
                <Link href="/terminos" style={{ color: "#F7D5DC" }}>
                  Términos
                </Link>{" "}
                ·{" "}
                <Link href="/privacidad" style={{ color: "#F7D5DC" }}>
                  Privacidad
                </Link>
              </div>
            </section>
          </main>
        </div>
      </div>
    </>
  );
}
