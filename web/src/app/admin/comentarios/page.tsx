import type { Metadata } from "next";
import Link from "next/link";
import { markFeedbackAction } from "@/app/admin/acciones";
import { getDb } from "@/db";
import { listFeedbackForAdmin, unreadFeedbackCount } from "@/lib/feedback";
import { requireAdmin } from "@/lib/session";
import { plural } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Comentarios · Administración",
  robots: { index: false },
};

const when = (d: Date) =>
  new Intl.DateTimeFormat("es-PE", {
    timeZone: "America/Lima",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(d);

export default async function Page({ searchParams }: PageProps<"/admin/comentarios">) {
  // El layout y la página se renderizan en paralelo: esta comprobación NO se puede dejar solo
  // en el layout, o los datos llegarían a la respuesta aunque el layout diga 404.
  await requireAdmin();
  const sp = await searchParams;
  const all = sp.ver === "todos";
  const db = await getDb();
  const [rows, unread] = await Promise.all([
    listFeedbackForAdmin(db, { unreadOnly: !all, limit: 100 }),
    unreadFeedbackCount(db),
  ]);
  return (
    <div
      style={{
        width: "100%",
        minHeight: "100dvh",
        boxSizing: "border-box",
        padding: "0 20px 24px",
        background: "#F5EEEA",
        fontFamily: "var(--font-nunito), sans-serif",
        color: "#3B2220",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}
    >
      <h1 style={{ margin: 0, fontFamily: "var(--font-fredoka), sans-serif", fontSize: "28px" }}>
        Comentarios
      </h1>
      <p style={{ margin: 0, fontSize: "13px", color: "#7A5A55" }}>
        Lo que la gente escribe en «Ayúdanos a mejorar» (al final de Yo). Su pareja no lo ve.
      </p>
      <div style={{ display: "flex", gap: "12px", fontSize: "14px", fontWeight: 800 }}>
        {all ? (
          <Link href="/admin/comentarios">Sin leer ({unread})</Link>
        ) : (
          <span>Sin leer ({unread})</span>
        )}
        {all ? <span>Todos</span> : <Link href="/admin/comentarios?ver=todos">Todos</Link>}
      </div>
      {rows.length === 0 && (
        <div style={{ fontSize: "14px", color: "#7A5A55" }}>
          {all ? "Todavía no hay comentarios." : "No hay comentarios sin leer."}
        </div>
      )}
      {rows.map((r) => (
        <div
          key={r.id}
          style={{
            background: "#FFFFFF",
            borderRadius: "18px",
            padding: "14px",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
            opacity: r.readAt ? 0.7 : 1,
          }}
        >
          <div style={{ fontSize: "15px", lineHeight: 1.45, whiteSpace: "pre-wrap" }}>{r.body}</div>
          <div style={{ fontSize: "12px", color: "#7A5A55", wordBreak: "break-all" }}>
            {r.name}
            {r.email ? ` · ${r.email}` : ""} · {when(r.createdAt)}
          </div>
          <form action={markFeedbackAction}>
            <input type="hidden" name="id" value={r.id} />
            <input type="hidden" name="read" value={r.readAt ? "0" : "1"} />
            {all && <input type="hidden" name="ver" value="todos" />}
            <button
              type="submit"
              style={{
                minHeight: "36px",
                borderRadius: "10px",
                border: "1px solid #E3D3CC",
                background: "#FFFFFF",
                fontWeight: 800,
                padding: "0 12px",
                font: "inherit",
                cursor: "pointer",
              }}
            >
              {r.readAt ? "Marcar como no leído" : "Marcar como leído"}
            </button>
          </form>
        </div>
      ))}
      {rows.length === 100 && (
        <div style={{ fontSize: "12px", color: "#7A5A55" }}>
          Mostrando los {plural(100, "comentario", "comentarios")} más recientes.
        </div>
      )}
    </div>
  );
}
