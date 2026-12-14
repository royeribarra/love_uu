import type { Metadata } from "next";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { daysBetween, longDateEs, todayLima } from "@/lib/dates";
import { MONTHS_ES, datesOfYear, monthGrid, type Fecha } from "@/lib/fechas";
import { requireReady } from "@/lib/session";
import { listScheduledPlans } from "@/lib/couple-plans";
import { getDateReminderPrefs } from "@/lib/date-reminders";
import { firstName, plural } from "@/lib/ui";
import { Recordatorios } from "./Recordatorios";

export const metadata: Metadata = { title: "Nuestras fechas · Love uu" };

const styles = `
.tiny{font-size:12px;color:#7A5A55}
.cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;text-align:center}
.wd{font-size:11px;font-weight:800;color:#7A5A55;padding:2px 0}
.d{height:44px;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:14px;font-weight:700;color:#3B2220;gap:1px}
.d small{font-size:12px;line-height:1}
.d.ours{background:#A03A69;color:#FFFFFF;font-weight:800}
.d.together{background:#F7D5DC;font-weight:800}
.d.holiday{background:#EDE6E2;color:#9A8A86}
.d.today{box-shadow:inset 0 0 0 2px #3B2220}
.nb{width:44px;height:44px;border-radius:50%;border:1px solid #E3D3CC;background:#FFFFFF;font-size:18px;font-weight:800;color:#3B2220;display:flex;align-items:center;justify-content:center;text-decoration:none}
.ev{display:flex;align-items:center;gap:12px;background:#FFFFFF;border-radius:16px;padding:10px 12px}
.ev .e{width:42px;height:42px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0}
.lg{display:flex;align-items:center;gap:6px;font-size:12px;color:#7A5A55}
.lg i{width:12px;height:12px;border-radius:4px;display:block}
`;

const WD = ["L", "M", "M", "J", "V", "S", "D"];

export default async function Page({ searchParams }: PageProps<"/fechas">) {
  const state = await requireReady();
  const sp = await searchParams;
  const today = todayLima();
  const [ty, tm] = today.split("-").map(Number);
  const raw = typeof sp.mes === "string" && /^\d{4}-\d{2}$/.test(sp.mes) ? sp.mes : null;
  const [y, m] = raw ? raw.split("-").map(Number) : [ty, tm];

  const db = await getDb();
  const partnerBirth = state.partner
    ? ((
        await db
          .select({ birthDate: users.birthDate })
          .from(users)
          .where(eq(users.id, state.partner.id))
          .limit(1)
      )[0]?.birthDate ?? null)
    : null;
  const input = {
    startedOn: state.couple!.startedOn,
    birthdays: [
      { name: firstName(state.user.name, "ti"), date: state.user.birthDate },
      ...(state.partner ? [{ name: firstName(state.partner.name), date: partnerBirth }] : []),
    ],
  };

  // Planes agendados en «Nuestros planes» (desde hoy, sin cumplir).
  const plans: Fecha[] = (await listScheduledPlans(db, state.couple!.id, today)).map((p) => ({
    date: p.date,
    title: `${p.text} · ${p.time}`,
    emoji: "💞",
    kind: "together",
  }));
  const year = [...datesOfYear(y, input), ...plans.filter((p) => p.date.startsWith(`${y}-`))];
  const byDay = new Map<number, Fecha>();
  for (const f of year) {
    const [fy, fm, fd] = f.date.split("-").map(Number);
    if (fy === y && fm === m && !byDay.has(fd)) byDay.set(fd, f);
  }
  const monthsOfThis = year.filter((f) => f.date.startsWith(`${y}-${String(m).padStart(2, "0")}`));

  const upcoming = [...datesOfYear(ty, input), ...datesOfYear(ty + 1, input), ...plans]
    .filter((f) => f.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);

  const prev = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
  const next = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
  const isThisMonth = y === ty && m === tm;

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
          gap: "12px",
        }}
      >
        <Link
          href="/inicio"
          style={{
            alignSelf: "flex-start",
            minHeight: "44px",
            display: "flex",
            alignItems: "center",
            fontWeight: 800,
            textDecoration: "none",
            color: "#A03A69",
          }}
        >
          ‹ Inicio
        </Link>
        <div>
          <h1
            style={{
              margin: 0,
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: 700,
              fontSize: "28px",
              lineHeight: 1.05,
            }}
          >
            Nuestras fechas
          </h1>
          <div className="tiny" style={{ marginTop: "4px" }}>
            Sus aniversarios, cumpleaños y feriados, para que ninguno se les pase.
          </div>
        </div>

        <Recordatorios initial={await getDateReminderPrefs(db, state.couple!.id)} />

        <div
          style={{
            background: "#FFFFFF",
            borderRadius: "22px",
            padding: "12px",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Link
              className="nb"
              href={`/fechas?mes=${prev}`}
              aria-label="Mes anterior"
              scroll={false}
            >
              ‹
            </Link>
            <div
              style={{
                fontFamily: "var(--font-fredoka), sans-serif",
                fontWeight: 600,
                fontSize: "19px",
              }}
            >
              {MONTHS_ES[m - 1]} {y}
            </div>
            <Link
              className="nb"
              href={`/fechas?mes=${next}`}
              aria-label="Mes siguiente"
              scroll={false}
            >
              ›
            </Link>
          </div>
          <div className="cal">
            {WD.map((w, i) => (
              <div key={i} className="wd" aria-hidden="true">
                {w}
              </div>
            ))}
            {monthGrid(y, m).map((d, i) => {
              if (!d) return <div key={i} />;
              const f = byDay.get(d);
              const isToday = isThisMonth && d === Number(today.slice(8));
              return (
                <div
                  key={i}
                  className={`d${f ? ` ${f.kind}` : ""}${isToday ? " today" : ""}`}
                  title={f?.title}
                  aria-label={`${d}${f ? `: ${f.title}` : ""}${isToday ? " (hoy)" : ""}`}
                >
                  {d}
                  {f && <small aria-hidden="true">{f.emoji}</small>}
                </div>
              );
            })}
          </div>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", paddingTop: "2px" }}>
            <span className="lg">
              <i style={{ background: "#A03A69" }} />
              De ustedes
            </span>
            <span className="lg">
              <i style={{ background: "#F7D5DC" }} />
              Para celebrar juntos
            </span>
            <span className="lg">
              <i style={{ background: "#EDE6E2" }} />
              Feriado
            </span>
            {isThisMonth && (
              <span className="lg">
                <i style={{ boxShadow: "inset 0 0 0 2px #3B2220" }} />
                Hoy
              </span>
            )}
          </div>
        </div>

        {!isThisMonth && monthsOfThis.length > 0 && (
          <>
            <div
              style={{
                fontFamily: "var(--font-fredoka), sans-serif",
                fontWeight: 600,
                fontSize: "18px",
              }}
            >
              En {MONTHS_ES[m - 1].toLowerCase()}
            </div>
            {monthsOfThis.map((f) => (
              <EventRow key={f.date + f.title} f={f} today={today} />
            ))}
          </>
        )}

        <div
          style={{
            fontFamily: "var(--font-fredoka), sans-serif",
            fontWeight: 600,
            fontSize: "18px",
          }}
        >
          Próximas fechas
        </div>
        {upcoming.map((f) => (
          <EventRow key={f.date + f.title} f={f} today={today} />
        ))}
      </div>
    </>
  );
}

function EventRow({ f, today }: { f: Fecha; today: string }) {
  const left = daysBetween(today, f.date);
  const inDays = left === 0 ? "¡Hoy!" : left > 0 ? `en ${plural(left, "día", "días")}` : "";
  if (f.kind === "holiday") {
    // Feriados: en gris, solo el nombre.
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "8px",
          padding: "4px 12px",
          fontSize: "14px",
          color: "#9A8A86",
        }}
      >
        <span style={{ fontWeight: 700 }}>{f.title}</span>
        <span style={{ fontSize: "12px", flexShrink: 0 }}>{inDays}</span>
      </div>
    );
  }
  return (
    <div className="ev">
      <div
        className="e"
        style={{
          background: f.kind === "ours" ? "#A03A69" : f.kind === "together" ? "#F7D5DC" : "#EDE6E2",
        }}
        aria-hidden="true"
      >
        {f.emoji}
      </div>
      <div style={{ flex: "1 1 auto", minWidth: 0 }}>
        <div style={{ fontWeight: 800, fontSize: "15px" }}>{f.title}</div>
        <div className="tiny">{longDateEs(f.date)}</div>
      </div>
      <div style={{ fontSize: "12px", fontWeight: 800, color: "#A03A69", flexShrink: 0 }}>
        {inDays}
      </div>
    </div>
  );
}
