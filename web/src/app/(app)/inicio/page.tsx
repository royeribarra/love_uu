import Link from "next/link";
import type { Metadata } from "next";
import { coupleCounter, todayLima } from "@/lib/dates";
import { requireReady } from "@/lib/session";

export const metadata: Metadata = { title: "Inicio · Love uu" };

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.pet{background-image:url(/mascota-perro.webp);background-size:300% 200%;background-repeat:no-repeat;background-color:#FFFFFF}
.pet.cat{background-image:url(/mascota-gato.webp)}
.p3{background-position:100% 0%}
.card{background:#FFFFFF;border-radius:20px;padding:14px 16px}
.tiny{font-size:12px;color:#7A5A55}
.nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border-top:1px solid #E3D3CC;padding-top:8px}
.nav a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:52px;font-size:11px;font-weight:700;color:#7A5A55;text-decoration:none}
.nav svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.nav .on{color:#A03A69;font-weight:800}
`;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default async function Page() {
  const state = await requireReady();
  const couple = state.couple!;
  const pet = state.pet!;
  const me = state.user.name.split(" ")[0];
  const partner = state.partner?.name.split(" ")[0] ?? "Tu pareja";
  const today = todayLima();
  const counter = coupleCounter(couple.startedOn ?? today, today);
  const anniversary =
    counter.daysToNext === 0
      ? `¡Hoy cumplen ${plural(counter.nextMonthIndex, "mes", "meses")}!`
      : `Mesiversario en ${plural(counter.daysToNext, "día", "días")} · ${plural(counter.nextMonthIndex, "mes", "meses")}`;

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
          <div
            style={{
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "600",
              fontSize: "22px",
            }}
          >
            {partner} y {me}
          </div>
          <Link
            href="/ajustes"
            aria-label="Ajustes"
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "11px",
              textDecoration: "none",
              background: "#A03A69",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                fontFamily: "var(--font-fredoka), sans-serif",
                fontWeight: "700",
                fontSize: "17px",
                color: "#FFFFFF",
              }}
            >
              u
              <svg
                width="6"
                height="5"
                viewBox="0 0 20 18"
                aria-hidden="true"
                style={{ margin: "0 1px" }}
              >
                <path
                  d="M10 17.5C10 17.5 0.5 11.5 0.5 5.6C0.5 2.6 2.9 0.5 5.6 0.5C7.5 0.5 9.1 1.6 10 3.2C10.9 1.6 12.5 0.5 14.4 0.5C17.1 0.5 19.5 2.6 19.5 5.6C19.5 11.5 10 17.5 10 17.5Z"
                  fill="#E8697D"
                ></path>
              </svg>
              u
            </div>
          </Link>
        </div>
        <div
          style={{
            background: "#E6DAD3",
            borderRadius: "24px",
            padding: "18px",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}
        >
          <div
            className="tiny"
            style={{ fontWeight: "800", letterSpacing: "0.1em", textTransform: "uppercase" }}
          >
            Juntos hace
          </div>
          <div
            style={{
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "700",
              fontSize: "56px",
              lineHeight: "1",
              color: "#A03A69",
            }}
          >
            {plural(counter.days, "día", "días")}
          </div>
          <div
            style={{
              alignSelf: "flex-start",
              marginTop: "6px",
              background: "#FFFFFF",
              borderRadius: "999px",
              padding: "6px 12px",
              fontSize: "13px",
              fontWeight: "700",
            }}
          >
            {anniversary}
          </div>
        </div>
        <div className="card" style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div
            className={`pet p3${pet.species === "cat" ? " cat" : ""}`}
            role="img"
            aria-label={`${pet.name} feliz`}
            style={{ width: "92px", height: "77px", borderRadius: "14px", flexShrink: "0" }}
          ></div>
          <div style={{ display: "flex", flexDirection: "column", gap: "4px", minWidth: "0" }}>
            <div
              style={{
                fontFamily: "var(--font-fredoka), sans-serif",
                fontWeight: "600",
                fontSize: "20px",
              }}
            >
              {pet.name}
            </div>
            <div className="tiny">Nivel {pet.level} · crece con su racha</div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                fontWeight: "800",
                fontSize: "14px",
              }}
            >
              <svg width="16" height="14" viewBox="0 0 20 18" aria-hidden="true">
                <path
                  d="M10 17.5C10 17.5 0.5 11.5 0.5 5.6C0.5 2.6 2.9 0.5 5.6 0.5C7.5 0.5 9.1 1.6 10 3.2C10.9 1.6 12.5 0.5 14.4 0.5C17.1 0.5 19.5 2.6 19.5 5.6C19.5 11.5 10 17.5 10 17.5Z"
                  fill="#E8697D"
                ></path>
              </svg>
              Racha de {plural(pet.streakDays, "día", "días")}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <Link
            href="/animo"
            className="card"
            style={{ flex: "1 1 0", minWidth: "0", textDecoration: "none", color: "#3B2220" }}
          >
            <div className="tiny">Tú</div>
            <div style={{ fontWeight: "800", fontSize: "15px" }}>¿Cómo estás hoy?</div>
          </Link>
          <div className="card" style={{ flex: "1 1 0", minWidth: "0", background: "#FFFFFF" }}>
            <div className="tiny">{partner}</div>
            <div style={{ fontWeight: "800", fontSize: "15px" }}>Aún sin ánimo hoy</div>
          </div>
        </div>
        <Link
          href="/pregunta"
          className="card"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "4px",
            textDecoration: "none",
            color: "#3B2220",
            border: "2px solid #A03A69",
          }}
        >
          <div
            className="tiny"
            style={{
              fontWeight: "800",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#A03A69",
            }}
          >
            Pregunta de hoy
          </div>
          <div
            style={{
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: "600",
              fontSize: "19px",
              lineHeight: "1.2",
            }}
          >
            ¿Qué canción te recuerda a mí?
          </div>
          <div className="tiny">Cuéntale a {partner} lo que piensas</div>
        </Link>
        <Link
          href="/zumbido"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "10px",
            minHeight: "56px",
            borderRadius: "999px",
            background: "#A03A69",
            color: "#FFFFFF",
            fontWeight: "800",
            fontSize: "17px",
            textDecoration: "none",
          }}
        >
          <span style={{ display: "flex", gap: "4px" }} aria-hidden="true">
            <i
              style={{
                display: "block",
                width: "14px",
                height: "8px",
                borderRadius: "4px",
                background: "#F7D5DC",
              }}
            ></i>
            <i
              style={{
                display: "block",
                width: "14px",
                height: "8px",
                borderRadius: "4px",
                background: "#F7D5DC",
              }}
            ></i>
          </span>
          Enviar zumbido
        </Link>
        <nav className="nav" style={{ marginTop: "auto" }} aria-label="Navegación principal">
          <Link className="on" aria-current="page" href="/inicio">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M3 9.5 L10 3.5 L17 9.5 V17 H12.5 V12 H7.5 V17 H3 Z"></path>
            </svg>
            Inicio
          </Link>
          <Link href="/chat">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 4.5 H16 A1.5 1.5 0 0 1 17.5 6 V12.5 A1.5 1.5 0 0 1 16 14 H9 L5.5 17 V14 H4 A1.5 1.5 0 0 1 2.5 12.5 V6 A1.5 1.5 0 0 1 4 4.5 Z"></path>
            </svg>
            Chat
          </Link>
          <Link href="/pregunta">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="10" cy="10" r="7.5"></circle>
              <path d="M7.8 8 A2.3 2.3 0 1 1 10.8 10.2 C10.2 10.5 10 11 10 11.8"></path>
              <path d="M10 14.3 L10 14.4"></path>
            </svg>
            Pregunta
          </Link>
          <Link href="/recuerdos">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <rect x="2.5" y="4" width="15" height="12" rx="2.5"></rect>
              <circle cx="7.5" cy="8.5" r="1.5"></circle>
              <path d="M17.5 13 L13 9 L5 16"></path>
            </svg>
            Recuerdos
          </Link>
          <Link href="/animo">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="10" cy="7" r="3.5"></circle>
              <path d="M3.5 17.5 C4.5 13.5 7 12 10 12 C13 12 15.5 13.5 16.5 17.5"></path>
            </svg>
            Yo
          </Link>
        </nav>
      </div>
    </>
  );
}
