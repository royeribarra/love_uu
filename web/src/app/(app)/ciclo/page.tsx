import type { Metadata } from "next";
import Link from "next/link";
import { activateCycleAction } from "@/app/(app)/cuenta/acciones";
import { getDb } from "@/db";
import { cryptoEnabled } from "@/lib/crypto";
import { getConsent, listPeriods, predict } from "@/lib/cycle";
import { todayLima } from "@/lib/dates";
import { requireAccount } from "@/lib/session";
import { firstName } from "@/lib/ui";
import CicloClient from "./CicloClient";

export const metadata: Metadata = { title: "Registro de ciclo · Love uu" };

const styles = `
.pt{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.45}
.pt b{display:block}
.ok{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.4}
.ok input{width:22px;height:22px;accent-color:#A03A69;flex-shrink:0;margin:0}
.btn{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:999px;font-weight:800;font-size:16px;text-decoration:none;border:none;font-family:var(--font-nunito),sans-serif;cursor:pointer}
`;

const Heart = () => (
  <svg
    width="18"
    height="16"
    viewBox="0 0 20 18"
    aria-hidden="true"
    style={{ flexShrink: 0, marginTop: 3 }}
  >
    <path
      d="M10 17.5C10 17.5 0.5 11.5 0.5 5.6C0.5 2.6 2.9 0.5 5.6 0.5C7.5 0.5 9.1 1.6 10 3.2C10.9 1.6 12.5 0.5 14.4 0.5C17.1 0.5 19.5 2.6 19.5 5.6C19.5 11.5 10 17.5 10 17.5Z"
      fill="#E8697D"
    />
  </svg>
);

export default async function Page({ searchParams }: PageProps<"/ciclo">) {
  const state = await requireAccount();
  const sp = await searchParams;
  const db = await getDb();
  const closed = state.couple?.status === "capsule"; // Modo yo
  const back = closed ? "/modo-yo" : "/animo";
  const partner = firstName(state.partner?.name);
  const enabled = cryptoEnabled();
  const consent = enabled ? await getConsent(db, state.user.id) : null;

  const shell = {
    width: "100%",
    minHeight: "100dvh",
    boxSizing: "border-box",
    padding: "28px 20px 24px",
    background: "#F5EEEA",
    fontFamily: "var(--font-nunito), sans-serif",
    color: "#3B2220",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  } as const;
  const back_ = (
    <Link
      href={back}
      style={{
        alignSelf: "flex-start",
        minHeight: "44px",
        display: "flex",
        alignItems: "center",
        fontWeight: 800,
        textDecoration: "none",
      }}
    >
      ‹ {closed ? "Modo yo" : "Yo"}
    </Link>
  );

  if (!enabled) {
    return (
      <div style={shell}>
        {back_}
        <h1 style={{ margin: 0, fontFamily: "var(--font-fredoka), sans-serif", fontSize: "28px" }}>
          Registro de ciclo
        </h1>
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: "20px",
            padding: "16px",
            fontSize: "14px",
            lineHeight: 1.5,
          }}
        >
          Esta función todavía no está disponible. Es un dato de salud y solo se activa cuando el
          cifrado está configurado.
        </div>
      </div>
    );
  }

  if (consent) {
    const periods = await listPeriods(db, state.user.id);
    const today = todayLima();
    const p = predict(
      periods.map((x) => x.start),
      today,
    );
    return (
      <div style={shell}>
        {back_}
        <CicloClient
          today={today}
          periods={periods}
          next={p.next}
          daysUntil={p.daysUntil}
          avg={p.avg}
          basedOn={p.basedOn}
          suggest={consent.suggestCareMode}
          partner={partner}
          canSuggest={!closed}
        />
      </div>
    );
  }

  return (
    <>
      <style>{styles}</style>
      <form action={activateCycleAction} style={shell}>
        {back_}
        <div>
          <h1
            style={{
              margin: 0,
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: 700,
              fontSize: "30px",
              lineHeight: 1.05,
            }}
          >
            Registro de ciclo
          </h1>
          <p style={{ margin: "6px 0 0", fontSize: "14px", color: "#7A5A55" }}>
            Es opcional. Léelo con calma antes de activarlo.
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
          <div className="pt">
            <Heart />
            <div>
              <b>Es un dato de salud</b>
              Lo guardamos cifrado. En la app, solo tú puedes verlo.
            </div>
          </div>
          <div className="pt">
            <Heart />
            <div>
              <b>{closed ? "Nadie más ve tus fechas" : `${partner} nunca ve tus fechas`}</b>
              {closed ? "Son solo tuyas." : `Solo ve «necesito cuidados» si tú decides activarlo.`}
            </div>
          </div>
          <div className="pt">
            <Heart />
            <div>
              <b>Lo borras cuando quieras</b>
              Al desactivarlo, se eliminan todas tus fechas.
            </div>
          </div>
        </div>
        <label className="ok" htmlFor="accept">
          <input id="accept" name="accept" type="checkbox" required />
          <span>
            Acepto que Love uu guarde mis fechas de ciclo para darme recordatorios.{" "}
            <b>Obligatorio para activar.</b>
          </span>
        </label>
        {!closed && (
          <label className="ok" htmlFor="suggest">
            <input id="suggest" name="suggest" type="checkbox" />
            <span>
              Quiero que la app me sugiera activar «necesito cuidados» en ciertos días. Opcional.
            </span>
          </label>
        )}
        {sp.error === "consent" && (
          <div role="alert" style={{ fontWeight: 700, color: "#A33A2E" }}>
            Para activarlo tienes que aceptar que guardemos tus fechas.
          </div>
        )}
        <Link href="/privacidad#ciclo" style={{ fontSize: "13px", fontWeight: 800 }}>
          Cómo cuidamos tus datos
        </Link>
        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "10px" }}>
          <button className="btn" type="submit" style={{ background: "#A03A69", color: "#FFFFFF" }}>
            Activar registro
          </button>
          <Link
            className="btn"
            href={back}
            style={{ background: "transparent", color: "#3B2220", border: "1px solid #E3D3CC" }}
          >
            Ahora no
          </Link>
        </div>
      </form>
    </>
  );
}
