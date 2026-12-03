import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/db";
import { Helpline, Logo, MODO_YO_CSS, ModoYoShell } from "@/components/ModoYo";
import { ModoYoNav } from "@/components/ModoYoNav";
import { todayLima } from "@/lib/dates";
import {
  MODO_YO_DAYS,
  capsuleDaysLeft,
  getCheckin,
  modoYoDay,
  needsSupport,
  phaseOf,
} from "@/lib/modoyo";
import { requireModoYo } from "@/lib/session";
import { PET_CSS, firstName, petClass, plural } from "@/lib/ui";
import CheckinClient from "./CheckinClient";

export const metadata: Metadata = { title: "Modo yo · Love uu" };

const styles = `${PET_CSS}${MODO_YO_CSS}`;

export default async function Page() {
  const state = await requireModoYo();
  const db = await getDb();
  const today = todayLima();
  const day = modoYoDay(state.journey.startedAt);
  const phase = phaseOf(day);
  const [checkin, support] = await Promise.all([
    getCheckin(db, state.user.id, today),
    needsSupport(db, state.user.id, today),
  ]);
  const left = capsuleDaysLeft(day);
  const shownDay = Math.min(day, MODO_YO_DAYS);

  return (
    <>
      <style>{styles}</style>
      <ModoYoShell>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Logo />
          <div className="tiny" style={{ fontWeight: 800 }}>
            Día {shownDay} de {MODO_YO_DAYS}
          </div>
        </div>

        <div
          className="card"
          style={{ background: "#DCE6E8", display: "flex", gap: "12px", alignItems: "center" }}
        >
          <div
            className={petClass(state.pet?.species ?? "dog", 6)}
            role="img"
            aria-label="Tu mascota, tranquila"
            style={{ width: "84px", height: "70px", borderRadius: "14px", flexShrink: 0 }}
          />
          <div>
            <div
              className="tiny"
              style={{ fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em" }}
            >
              Fase {phase.n} de 4 · {phase.name}
            </div>
            <h1 className="h1" style={{ fontSize: "22px", marginTop: "4px" }}>
              {phase.reading.title}
            </h1>
          </div>
        </div>

        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <div className="tiny" style={{ fontWeight: 800 }}>
            Lectura de {phase.reading.minutes} min
          </div>
          {phase.reading.paragraphs.map((p) => (
            <p key={p} style={{ margin: 0, fontSize: "15px", lineHeight: 1.55 }}>
              {p}
            </p>
          ))}
          <div style={{ fontSize: "14px", fontWeight: 700, color: "#4F8590" }}>
            {phase.reading.tip}
          </div>
        </div>

        <CheckinClient initial={checkin} />

        {support && (
          <div className="card" style={{ background: "#DCE6E8" }}>
            <div style={{ fontWeight: 800, marginBottom: "4px" }}>Llevas cinco días difíciles</div>
            <Helpline />
          </div>
        )}

        {state.couple!.farewellMessage && state.couple!.closedBy !== state.user.id && (
          <Link
            href="/mensaje"
            className="card"
            style={{
              textDecoration: "none",
              color: "#24464F",
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <span style={{ fontSize: "22px" }} aria-hidden="true">
              💌
            </span>
            <span style={{ flex: "1 1 auto" }}>
              <b style={{ display: "block" }}>
                {firstName(state.partner?.name, "Tu pareja")} te dejó un mensaje
              </b>
              <span className="tiny">Léelo cuando quieras</span>
            </span>
            <span style={{ fontWeight: 800 }} aria-hidden="true">
              ›
            </span>
          </Link>
        )}
        <Link
          href="/capsula"
          className="card"
          style={{
            textDecoration: "none",
            color: "inherit",
            display: "flex",
            flexDirection: "column",
            gap: "2px",
          }}
        >
          <div style={{ fontWeight: 800 }}>Cápsula de recuerdos ›</div>
          <div className="tiny">
            {left > 0 ? `${plural(left, "día", "días")} para decidir.` : "Hoy se cumple el plazo."}{" "}
            Los recuerdos están guardados y cerrados.
          </div>
        </Link>

        <Link
          href="/coach"
          className="card"
          style={{
            textDecoration: "none",
            color: "inherit",
            display: "flex",
            flexDirection: "column",
            gap: "2px",
          }}
        >
          <div style={{ fontWeight: 800 }}>Tu coach ›</div>
          <div className="tiny">
            Gratis: ejercicios guiados y diario. Con membresía: coach con IA para conversar.
          </div>
        </Link>

        <Helpline />
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "13px",
            fontWeight: 800,
          }}
        >
          <Link href="/ajustes" style={{ color: "#5F6A6D" }}>
            Ajustes y cuenta ›
          </Link>
        </div>

        <ModoYoNav active="/modo-yo" />
      </ModoYoShell>
    </>
  );
}
