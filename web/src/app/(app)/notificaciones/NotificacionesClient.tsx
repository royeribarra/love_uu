"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useAvisos, type AvisosCtx } from "@/components/useAvisos";
import type { Aviso } from "@/lib/avisos";
import { addDays, shortDateEs, timeLima, todayLima } from "@/lib/dates";

/** Bandeja de notificaciones: se abre tocando el logo de Inicio. */
export default function NotificacionesClient({ avisos, ctx }: { avisos: Aviso[]; ctx: AvisosCtx }) {
  const { items, unread, isRead, markRead, markAll } = useAvisos(avisos, ctx);
  const yesterday = addDays(ctx.today, -1);

  const groups = useMemo(() => {
    const rows = items.map((a) => {
      const exact = a.at.length > 10;
      const day = exact ? todayLima(new Date(a.at)) : a.at;
      return { a, day, sort: `${day}${exact ? a.at : "~"}` };
    });
    rows.sort((x, y) => y.sort.localeCompare(x.sort));
    const out: { title: string; rows: typeof rows }[] = [];
    for (const r of rows) {
      const title = r.day === ctx.today ? "Hoy" : r.day === yesterday ? "Ayer" : "Esta semana";
      const g = out.find((o) => o.title === title);
      if (g) g.rows.push(r);
      else out.push({ title, rows: [r] });
    }
    return out;
  }, [items, ctx.today, yesterday]);

  function when(a: Aviso, day: string) {
    if (a.at.length > 10) {
      return day === ctx.today || day === yesterday
        ? timeLima(a.at)
        : `${shortDateEs(day)} · ${timeLima(a.at)}`;
    }
    return day === ctx.today ? "Hoy" : shortDateEs(day);
  }

  return (
    <div
      style={{
        width: "100%",
        minHeight: "100dvh",
        boxSizing: "border-box",
        padding: "20px 20px 28px",
        background: "#F5EEEA",
        fontFamily: "var(--font-nunito), sans-serif",
        color: "#3B2220",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
      }}
    >
      <Link
        href="/inicio"
        style={{
          alignSelf: "flex-start",
          minHeight: "40px",
          display: "flex",
          alignItems: "center",
          fontWeight: 800,
          textDecoration: "none",
        }}
      >
        ‹ Inicio
      </Link>
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: "8px",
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
          Notificaciones
        </h1>
        {unread > 0 && (
          <button
            type="button"
            onClick={markAll}
            style={{
              border: "none",
              background: "transparent",
              padding: "6px 0",
              fontFamily: "inherit",
              fontWeight: 800,
              fontSize: "13px",
              color: "#A03A69",
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            Marcar como leído
          </button>
        )}
      </div>
      <div style={{ fontSize: "12px", color: "#7A5A55", marginTop: "-4px" }}>
        {unread
          ? `Tienes ${unread} sin leer`
          : items.length
            ? "Estás al día 💕"
            : "Aquí te avisamos cuando tu pareja haga algo para los dos."}
      </div>

      {groups.map((g) => (
        <section key={g.title} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <h2
            style={{
              margin: "6px 0 -4px",
              fontSize: "12px",
              fontWeight: 800,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#7A5A55",
            }}
          >
            {g.title}
          </h2>
          <div style={{ background: "#FFFFFF", borderRadius: "20px", overflow: "hidden" }}>
            {g.rows.map(({ a, day }, k) => {
              const unreadRow = !isRead(a.id);
              return (
                <Link
                  key={a.id}
                  href={a.href}
                  onClick={() => markRead(a.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "12px 14px",
                    background: unreadRow ? "#FBEFF2" : "#FFFFFF",
                    borderBottom: k === g.rows.length - 1 ? "none" : "1px solid #F0E6E1",
                    textDecoration: "none",
                    color: "#3B2220",
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "12px",
                      background: "#F5EEEA",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "19px",
                      flexShrink: 0,
                    }}
                  >
                    {a.emoji}
                  </span>
                  <span style={{ flex: "1 1 auto", minWidth: 0 }}>
                    <span
                      style={{
                        display: "block",
                        fontSize: "14px",
                        lineHeight: 1.35,
                        fontWeight: unreadRow ? 700 : 400,
                      }}
                    >
                      {a.who && <b>{a.who} </b>}
                      {a.text}
                    </span>
                    <span
                      style={{
                        fontSize: "12px",
                        color: unreadRow ? "#A03A69" : "#7A5A55",
                        fontWeight: unreadRow ? 800 : 400,
                      }}
                    >
                      {when(a, day)}
                    </span>
                  </span>
                  {unreadRow ? (
                    <span
                      aria-label="Sin leer"
                      style={{
                        width: "9px",
                        height: "9px",
                        borderRadius: "50%",
                        background: "#E8697D",
                        flexShrink: 0,
                      }}
                    />
                  ) : (
                    <span style={{ width: "9px", flexShrink: 0 }} />
                  )}
                </Link>
              );
            })}
          </div>
        </section>
      ))}

      <Link
        href="/ajustes"
        style={{
          textAlign: "center",
          marginTop: "6px",
          fontSize: "12px",
          fontWeight: 800,
          color: "#7A5A55",
        }}
      >
        Elegir qué avisos recibir › Ajustes
      </Link>
    </div>
  );
}
