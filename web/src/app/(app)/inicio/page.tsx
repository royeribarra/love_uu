import Link from "next/link";
import type { Metadata } from "next";
import { getDb } from "@/db";
import { coupleCounter, todayLima } from "@/lib/dates";
import { MOODS, getMyMood, getPartnerMood } from "@/lib/mood";
import { currentStreak, getQuestionView } from "@/lib/question";
import { requireSpace } from "@/lib/session";
import { AutoRefresh } from "@/components/AutoRefresh";
import { AvisosCard } from "@/components/AvisosCard";
import { BottomNav } from "@/components/BottomNav";
import { PetRoom } from "@/components/PetRoom";
import { FechaInicio } from "@/components/FechaInicio";
import { vapidPublicKey } from "@/lib/push";
import { plural } from "@/lib/ui";

export const metadata: Metadata = { title: "Inicio · Love uu" };

const styles = `body{margin:0}
a{color:#A03A69}a:hover{color:#3B2220}
.pet{background-image:url(/mascota-perro.webp);background-size:300% 200%;background-repeat:no-repeat;background-color:#FFFFFF}
.pet.cat{background-image:url(/mascota-gato.webp)}
.p3{background-position:100% 0%}
.card{background:#FFFFFF;border-radius:20px;padding:14px 16px}
.tiny{font-size:12px;color:#7A5A55}
`;

export default async function Page() {
  const state = await requireSpace();
  // Aún sin pareja: se ve el inicio, pero lo de a dos queda con candado hasta que se una.
  const waiting = state.couple!.status === "pending";
  const locked = "/esperando?bloqueado=1";
  const couple = state.couple!;
  const pet = state.pet!;
  const me = state.user.name.split(" ")[0];
  const partner = state.partner?.name.split(" ")[0] ?? "Tu pareja";
  const today = todayLima();
  const counter = coupleCounter(couple.startedOn ?? today, today);
  const db = await getDb();
  const partnerId = state.partner?.id ?? null;
  const [myMood, partnerMood, question] = await Promise.all([
    getMyMood(db, state.user.id, today),
    partnerId ? getPartnerMood(db, partnerId, today) : null,
    waiting
      ? null
      : getQuestionView(db, { coupleId: couple.id, userId: state.user.id, partnerId, today }),
  ]);
  const streak = currentStreak(pet, today);
  const myMoodLabel = myMood?.needsCare
    ? "Necesitas cuidados"
    : myMood?.mood
      ? MOODS[myMood.mood]
      : "¿Cómo estás hoy?";
  const partnerCare = !!partnerMood?.needsCare;
  const partnerLabel = partnerCare
    ? "Necesita cuidados"
    : (partnerMood?.mood ?? "Aún sin ánimo hoy");
  const questionHint = !question
    ? "🔒 Se abre cuando estén los dos"
    : question.mine && question.partner
      ? "Respondieron los dos · ver respuestas"
      : question.mine
        ? `Ya respondiste · esperando a ${partner}`
        : question.partnerAnswered
          ? `${partner} ya respondió · tu turno`
          : `Cuéntale a ${partner} lo que piensas`;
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
            padding: "16px 18px",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
            color: "#3B2220",
          }}
        >
          <div
            className="tiny"
            style={{ fontWeight: "800", letterSpacing: "0.1em", textTransform: "uppercase" }}
          >
            Juntos hace
          </div>
          <FechaInicio
            label={plural(counter.days, "día", "días")}
            startedOn={couple.startedOn ?? today}
            today={today}
            userId={state.user.id}
            partnerId={partnerId}
            partner={partner}
          />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "8px",
              marginTop: "6px",
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                background: "#FFFFFF",
                borderRadius: "999px",
                padding: "6px 10px",
                fontSize: "12px",
                fontWeight: "700",
              }}
            >
              {anniversary}
            </div>
            <Link
              href={waiting ? locked : "/fechas"}
              style={{
                background: "#A03A69",
                color: "#FFFFFF",
                borderRadius: "999px",
                padding: "6px 10px",
                fontSize: "12px",
                fontWeight: "800",
                whiteSpace: "nowrap",
                textDecoration: "none",
              }}
            >
              📅 Nuestras fechas
            </Link>
          </div>
        </div>
        <PetRoom
          species={pet.species}
          name={pet.name}
          level={pet.level}
          streak={streak}
          today={today}
          hourNow={limaHour()}
          rename={partnerId ? { userId: state.user.id, partnerId, partner } : undefined}
        />
        <div
          className="tiny"
          style={{
            fontWeight: "800",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            marginBottom: "-6px",
          }}
        >
          ¿Cómo están hoy?
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <Link
            href="/animo"
            className="card"
            style={{ flex: "1 1 0", minWidth: "0", textDecoration: "none", color: "#3B2220" }}
          >
            <div className="tiny">Tú</div>
            <div style={{ fontWeight: "800", fontSize: "15px" }}>{myMoodLabel}</div>
          </Link>
          {waiting ? (
            <Link
              href="/esperando"
              className="card"
              style={{
                flex: "1 1 0",
                minWidth: "0",
                textDecoration: "none",
                color: "#3B2220",
                background: "#F7D5DC",
              }}
            >
              <div className="tiny">Tu pareja</div>
              <div style={{ fontWeight: "800", fontSize: "15px" }}>Aún no se une · invitar ›</div>
            </Link>
          ) : (
            <div
              className="card"
              style={{
                flex: "1 1 0",
                minWidth: "0",
                background: partnerCare ? "#F7D5DC" : "#FFFFFF",
                border: partnerCare ? "2px solid #E8697D" : undefined,
                padding: partnerCare ? "10px 12px" : undefined,
                display: "flex",
                flexDirection: "column",
                gap: "6px",
              }}
            >
              <Link
                href="/pareja"
                aria-label={`${partner}: ${partnerLabel}. Ver su perfil`}
                style={{ textDecoration: "none", color: "#3B2220" }}
              >
                <div className="tiny">{partner} ›</div>
                <div style={{ fontWeight: "800", fontSize: "15px" }}>
                  {partnerCare ? `💗 ${partnerLabel}` : partnerLabel}
                </div>
              </Link>
              {partnerCare && (
                <Link
                  href="/zumbido"
                  style={{
                    minHeight: "36px",
                    borderRadius: "999px",
                    background: "#A03A69",
                    color: "#FFFFFF",
                    fontSize: "12px",
                    fontWeight: "800",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    textDecoration: "none",
                  }}
                >
                  Enviar zumbido
                </Link>
              )}
            </div>
          )}
        </div>
        <Link
          href={waiting ? locked : "/pregunta"}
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
            {question?.text ?? "Una pregunta nueva cada día, para responder los dos"}
          </div>
          <div className="tiny">{questionHint}</div>
        </Link>
        <Link
          href={waiting ? locked : "/coincidencias"}
          className="card"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            textDecoration: "none",
            color: "#3B2220",
          }}
        >
          <span style={{ fontSize: "24px" }} aria-hidden="true">
            💞
          </span>
          <span style={{ flex: "1 1 auto" }}>
            <b style={{ display: "block", fontSize: "15px" }}>Coincidencias de la semana</b>
            <span className="tiny">
              {waiting
                ? "🔒 Se abre cuando estén los dos"
                : "5 planes para decir sí o no, en privado"}
            </span>
          </span>
          <span style={{ fontWeight: 800, color: "#A03A69" }} aria-hidden="true">
            ›
          </span>
        </Link>
        <Link
          href={waiting ? locked : "/zumbido"}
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
          {waiting ? "🔒 Enviar zumbido" : "Enviar zumbido"}
        </Link>
        <AvisosCard publicKey={vapidPublicKey} />
        {waiting && <AutoRefresh seconds={30} />}
        <BottomNav active={"/inicio"} style={{ marginTop: "auto" }} />
      </div>
    </>
  );
}

/** Hora actual en Lima, de 0 a 23. */
function limaHour(): number {
  const h = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Lima",
    hour: "numeric",
    hourCycle: "h23",
  }).format(new Date());
  return Number(h) % 24;
}
