import type { Metadata } from "next";
import Link from "next/link";
import { Avisame } from "@/components/Avisame";
import { BottomNav } from "@/components/BottomNav";
import { getDb } from "@/db";
import { shortDateEs, todayLima } from "@/lib/dates";
import { listTimeline } from "@/lib/memories";
import { storageUsage } from "@/lib/photos";
import { requireReady } from "@/lib/session";
import { getMyFeatureRequests } from "@/lib/proximamente";
import { firstName, plural } from "@/lib/ui";

export const metadata: Metadata = { title: "Recuerdos · Love uu" };

const styles = `
.tiny{font-size:12px;color:#7A5A55}
.tl{display:flex;flex-direction:row-reverse;overflow-x:auto;padding:0 12px 4px;scrollbar-width:none;width:100%;box-sizing:border-box}
.tl::-webkit-scrollbar{display:none}
.ev{flex:0 0 auto;width:96px;display:flex;flex-direction:column;align-items:center;gap:4px;position:relative;text-decoration:none;color:#3B2220;padding-top:2px}
.ev::before{content:"";position:absolute;top:13px;left:0;right:0;height:3px;background:#E3D3CC}
.ev .dot{position:relative;z-index:1;width:24px;height:24px;border-radius:50%;background:#FFFFFF;border:3px solid #A03A69;box-sizing:border-box;overflow:hidden}
.ev .dot img{width:100%;height:100%;object-fit:cover;display:block}
.ev.hito .dot{background:#F7D5DC;border-color:#E8697D}
.ev.add .dot{background:#A03A69;color:#FFFFFF;font-size:16px;font-weight:800;width:28px;height:28px;margin-top:-2px;display:flex;align-items:center;justify-content:center}
.ev.add::before{right:50%}
.ev.first::before{left:50%}
.ev .when{font-size:10px;font-weight:800;color:#A03A69;margin-top:2px}
.ev .blk{width:88px;height:76px;border-radius:12px;background:#FFFFFF;box-sizing:border-box;overflow:hidden;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:6px;font-size:10px;line-height:1.25;color:#7A5A55;box-shadow:0 2px 6px rgba(59,34,32,.08)}
.ev .blk b{display:block;max-width:100%;font-size:11px;color:#3B2220;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ev .blk .em{font-size:16px}
.ev .blk.ph{padding:0;position:relative;background:#E6DAD3}
.ev .blk.ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ev .blk.ph b{position:absolute;left:0;right:0;bottom:0;padding:12px 4px 4px;background:linear-gradient(rgba(59,34,32,0),rgba(59,34,32,.6));color:#FFFFFF}
.ev.hito .blk{background:#F7D5DC}
.ev.add .blk{background:transparent;box-shadow:none;border:2px dashed #E3D3CC;color:#A03A69;font-weight:800;font-size:11px}
.tabs{display:flex;gap:6px;padding:0 20px}
.tab{flex:1 1 0;min-height:40px;border-radius:999px;font-weight:800;font-size:13px;border:1px solid #E3D3CC;background:#FFFFFF;color:#7A5A55;display:flex;align-items:center;justify-content:center;text-decoration:none}
.tab.on{background:#A03A69;color:#FFFFFF;border-color:#A03A69}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;padding:0 3px}
.g{aspect-ratio:1/1;position:relative;display:block;background:#E6DAD3;overflow:hidden}
.g img{width:100%;height:100%;object-fit:cover;display:block}
.g .top{position:absolute;left:0;right:0;top:0;padding:6px 7px 16px;background:linear-gradient(rgba(59,34,32,.6),rgba(59,34,32,0));color:#FFFFFF;font-size:10px;line-height:1.2}
.g .top b{display:block;font-size:11px}
.empty{margin:0 20px;background:#FFFFFF;border-radius:20px;padding:28px 20px;text-align:center;display:flex;flex-direction:column;gap:6px}
.empty .big{font-family:var(--font-fredoka),sans-serif;font-weight:600;font-size:20px}
`;

/** "25 mar" este año; "25 mar 2025" si es de otro año. */
function dateEs(day: string, today: string): string {
  return day.slice(0, 4) === today.slice(0, 4)
    ? shortDateEs(day)
    : `${shortDateEs(day)} ${day.slice(0, 4)}`;
}

function milestoneEmoji(title: string): string {
  if (/racha/i.test(title)) return "🔥";
  if (/nivel/i.test(title)) return "⭐";
  if (/año/i.test(title) && !/mes/i.test(title)) return "🥂";
  return "💞";
}

/** Una línea corta que explica el hito. */
function milestoneNote(title: string): string {
  if (/racha/i.test(title)) return "Respondieron juntos";
  if (/nivel/i.test(title)) return "Su mascota creció";
  if (/año/i.test(title) && !/mes/i.test(title)) return "Su aniversario";
  if (/^Cumplieron/.test(title)) return "Su mesario";
  return "";
}

/** "Cumplieron 1 año y 8 meses" -> "1 año y 8 meses"; "¡3 días de racha!" -> "Racha de 3". */
function shortMilestone(title: string): string {
  const racha = title.match(/(\d+) días de racha/);
  if (racha) return `Racha de ${racha[1]}`;
  return title.replace(/^Cumplieron /, "");
}

const mb = (bytes: number) =>
  bytes >= 1024 ** 3
    ? `${Number((bytes / 1024 ** 3).toFixed(1))} GB`
    : `${Math.max(1, Math.round(bytes / 1024 ** 2))} MB`;

export default async function Page({ searchParams }: PageProps<"/recuerdos">) {
  const state = await requireReady();
  const sp = await searchParams;
  const view = sp.ver === "fotos" || sp.ver === "videos" ? sp.ver : "todo";
  const db = await getDb();
  const requested = await getMyFeatureRequests(db, state.user.id);
  const today = todayLima();
  const [timeline, usage] = await Promise.all([
    listTimeline(db, {
      coupleId: state.couple!.id,
      userId: state.user.id,
      startedOn: state.couple!.startedOn,
      today,
    }),
    storageUsage(db, state.couple!.id),
  ]);
  // Los niveles de la mascota no se muestran hasta tener las imágenes de su crecimiento.
  const items = timeline.filter((it) => !(it.type === "milestone" && /nivel/i.test(it.title)));
  const almostFull = usage.percent >= 80;
  // La historia arranca el día que empezaron (si lo pusieron).
  const startedOn = state.couple!.startedOn;

  // Banco de fotos: todas las fotos de los recuerdos, de la más nueva a la más vieja.
  const photos = items.flatMap((it) =>
    it.type === "memory"
      ? it.photoIds.map((pid) => ({
          pid,
          memoryId: it.id,
          title: it.title,
          byMe: it.byMe,
          day: it.day,
        }))
      : [],
  );
  const showVideos = view === "videos";
  const meName = firstName(state.user.name, "Tú");
  const partnerName = firstName(state.partner?.name);
  const tab = (key: string, label: string) => (
    <Link
      key={key}
      href={key === "todo" ? "/recuerdos" : `/recuerdos?ver=${key}`}
      scroll={false}
      className={`tab${view === key ? " on" : ""}`}
      aria-current={view === key ? "page" : undefined}
    >
      {label}
    </Link>
  );

  return (
    <>
      <style>{styles}</style>
      <div
        style={{
          width: "100%",
          minHeight: "100dvh",
          boxSizing: "border-box",
          padding: "28px 0 12px",
          background: "#F5EEEA",
          fontFamily: "var(--font-nunito), sans-serif",
          color: "#3B2220",
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          position: "relative",
        }}
      >
        <div
          style={{
            padding: "0 20px",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
            }}
          >
            <h1
              style={{
                margin: 0,
                fontFamily: "var(--font-fredoka), sans-serif",
                fontWeight: 700,
                fontSize: "30px",
                lineHeight: 1.05,
              }}
            >
              Recuerdos
            </h1>
            <div className="tiny" style={{ fontWeight: 800 }}>
              Espacio {usage.percent} % usado
            </div>
          </div>
          <div
            role="progressbar"
            aria-label="Espacio usado"
            aria-valuenow={usage.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            style={{
              height: "8px",
              borderRadius: "4px",
              background: "#E3D3CC",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${usage.percent}%`,
                height: "100%",
                background: almostFull ? "#A33A2E" : "#A03A69",
              }}
            />
          </div>
          <div
            className="tiny"
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: "-2px",
            }}
          >
            <span>
              {mb(usage.used)} de {mb(usage.quota)}
            </span>
            <Link
              href="/tienda"
              style={{
                fontWeight: 800,
                textDecoration: "none",
                color: "#A03A69",
              }}
            >
              Más espacio ›
            </Link>
          </div>
        </div>

        <div
          className="tiny"
          style={{
            padding: "6px 20px 0",
            fontWeight: 800,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          Su historia
        </div>
        {/* row-reverse: el primer elemento queda a la derecha y la línea arranca mostrando lo más reciente. */}
        <div
          className="tl"
          role="list"
          aria-label="Línea del tiempo, de lo más antiguo a lo más reciente"
        >
          <Link
            className="ev add"
            role="listitem"
            href="/nuevo-recuerdo"
            aria-label="Agregar un recuerdo"
          >
            <span className="dot" aria-hidden="true">
              +
            </span>
            <span className="when">Ahora</span>
            <span className="blk">Agregar un recuerdo</span>
          </Link>
          {items.map((it, i) => {
            const when = it.day === today ? "Hoy" : dateEs(it.day, today);
            const cls = `ev${it.type === "milestone" ? " hito" : ""}${i === items.length - 1 && !startedOn ? " first" : ""}`;
            if (it.type === "milestone") {
              return (
                <div key={it.id} className={cls} role="listitem" title={it.title}>
                  <span className="dot" />
                  <span className="when">{when}</span>
                  <span className="blk">
                    <span className="em" aria-hidden="true">
                      {milestoneEmoji(it.title)}
                    </span>
                    <b>{shortMilestone(it.title)}</b>
                    {milestoneNote(it.title)}
                  </span>
                </div>
              );
            }
            const cover = it.photoIds[0];
            return (
              <Link
                key={it.id}
                className={cls}
                role="listitem"
                href={`/recuerdos/${it.id}`}
                title={it.title}
              >
                <span className="dot" />
                <span className="when">{when}</span>
                {cover ? (
                  <span className="blk ph">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/api/fotos/${cover}`} alt="" loading="lazy" />
                    <b>
                      {it.title} · {plural(it.photoIds.length, "foto", "fotos")}
                    </b>
                  </span>
                ) : (
                  <span className="blk">
                    <span className="em" aria-hidden="true">
                      📷
                    </span>
                    <b>{it.title}</b>
                  </span>
                )}
              </Link>
            );
          })}
          {startedOn && (
            <div className="ev hito first" role="listitem" title="El día que empezaron">
              <span className="dot" />
              <span className="when">{dateEs(startedOn, today)}</span>
              <span className="blk">
                <span className="em" aria-hidden="true">
                  💞
                </span>
                <b>Empezaron</b>
                Aquí comenzó todo
              </span>
            </div>
          )}
        </div>

        <div className="tabs" role="navigation" aria-label="Qué mostrar">
          {tab("todo", "Todo")}
          {tab("fotos", "Fotos")}
          {tab("videos", "Videos")}
        </div>

        {showVideos ? (
          <div className="empty">
            <div className="big">🎬 Muy pronto</div>
            <div className="tiny">Muy pronto podrán guardar videos de sus momentos.</div>
            <div style={{ alignSelf: "center", marginTop: "6px" }}>
              <Avisame id="videos" requested={requested.includes("videos")} />
            </div>
          </div>
        ) : photos.length === 0 ? (
          <div className="empty">
            <div className="big">Aún no hay fotos</div>
            <div className="tiny">Toca el + para guardar su primera foto juntos.</div>
          </div>
        ) : (
          <div className="grid">
            {photos.map((ph, i) => (
              <Link
                key={ph.pid}
                href={`/recuerdos/${ph.memoryId}`}
                className="g"
                aria-label={`${ph.title}, foto ${i + 1}, subida por ${ph.byMe ? meName : partnerName}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/fotos/${ph.pid}`} alt="" loading="lazy" />
                <span className="top">
                  <b>{ph.byMe ? meName : partnerName}</b>
                  {ph.day === today ? "Hoy" : dateEs(ph.day, today)}
                </span>
              </Link>
            ))}
          </div>
        )}

        {almostFull && (
          <div
            style={{
              background: "#F7D5DC",
              borderRadius: "16px",
              padding: "12px 14px",
              margin: "0 20px",
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <div style={{ flex: "1 1 0", minWidth: 0 }}>
              <div style={{ fontWeight: 800, fontSize: "14px" }}>
                {usage.percent >= 100 ? "Su espacio está lleno" : "Su espacio está casi lleno"}
              </div>
              <div className="tiny" style={{ color: "#3B2220" }}>
                Consigan más con la membresía de pareja.
              </div>
            </div>
            <Link
              href="/tienda"
              style={{
                minHeight: "44px",
                display: "flex",
                alignItems: "center",
                padding: "0 14px",
                borderRadius: "999px",
                background: "#3B2220",
                color: "#F5EEEA",
                fontWeight: 800,
                fontSize: "13px",
                textDecoration: "none",
                flexShrink: 0,
              }}
            >
              Ver planes
            </Link>
          </div>
        )}

        <Link
          href="/nuevo-recuerdo"
          aria-label="Agregar fotos"
          style={{
            position: "absolute",
            right: "20px",
            bottom: "96px",
            zIndex: 3,
            width: "60px",
            height: "60px",
            borderRadius: "50%",
            background: "#A03A69",
            color: "#FFFFFF",
            fontSize: "30px",
            lineHeight: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textDecoration: "none",
            boxShadow: "0 8px 20px -8px #A03A69",
          }}
        >
          +
        </Link>
        <div style={{ marginTop: "auto", padding: "0 20px" }}>
          <BottomNav active="/recuerdos" />
        </div>
      </div>
    </>
  );
}
