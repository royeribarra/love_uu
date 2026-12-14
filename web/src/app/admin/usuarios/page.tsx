import type { Metadata } from "next";
import { deleteUserAction, setUserDisabledAction } from "@/app/admin/acciones";
import { getDb } from "@/db";
import { listUsersForAdmin, type AdminUserRow } from "@/lib/admin-users";
import { CONFIRM_WORD } from "@/lib/constants";
import { requireAdmin } from "@/lib/session";
import { plural } from "@/lib/ui";

export const metadata: Metadata = { title: "Usuarios · Administración", robots: { index: false } };

const SPACE: Record<AdminUserRow["space"], { label: string; bg: string }> = {
  none: { label: "Sin espacio", bg: "#EFE6E1" },
  pending: { label: "Esperando pareja", bg: "#F7D5DC" },
  active: { label: "Activo", bg: "#DDEBD8" },
  capsule: { label: "Cápsula (Modo yo)", bg: "#EAD6D2" },
  archived: { label: "Archivado", bg: "#EFE6E1" },
  deleted: { label: "Borrado", bg: "#EFE6E1" },
};

const MSG: Record<string, string> = {
  ok: "Cuenta borrada.",
  confirm: `Para borrar escribe ${CONFIRM_WORD} en la casilla de esa cuenta.`,
  self: "No puedes borrar tu propia cuenta desde aquí.",
  error: "No se pudo hacer el cambio.",
  off: "Cuenta desactivada: ya no puede entrar. Puedes reactivarla cuando quieras.",
  on: "Cuenta reactivada.",
  "confirm-off": "Para desactivar, marca la casilla de esa cuenta.",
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

export default async function Page({ searchParams }: PageProps<"/admin/usuarios">) {
  // El layout y la página se renderizan en paralelo: esta comprobación NO se puede dejar solo
  // en el layout, o los datos llegarían a la respuesta aunque el layout diga 404.
  const admin = await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const msg = typeof sp.msg === "string" ? MSG[sp.msg] : undefined;
  const rows = await listUsersForAdmin(await getDb(), { q, limit: 100 });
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
        Usuarios
      </h1>
      <p style={{ margin: 0, fontSize: "13px", color: "#7A5A55" }}>
        Desactivar impide entrar a la app sin borrar nada, y se puede deshacer con Reactivar. Borrar
        una cuenta es lo mismo que &quot;Borrar mi cuenta&quot;: se borran sus datos personales, se
        cierra su espacio (su pareja recibe el aviso) y se conservan los pagos. No se puede
        deshacer. Esa persona puede volver a registrarse con la misma cuenta de Google.
      </p>
      <form style={{ display: "flex", gap: "8px" }}>
        <input
          name="q"
          defaultValue={q}
          placeholder="Buscar por nombre o correo"
          aria-label="Buscar por nombre o correo"
          style={{
            flex: 1,
            minHeight: "44px",
            borderRadius: "12px",
            border: "1px solid #E3D3CC",
            padding: "0 12px",
            font: "inherit",
          }}
        />
        <button
          type="submit"
          style={{
            minHeight: "44px",
            borderRadius: "12px",
            border: "none",
            background: "#A03A69",
            color: "#FFFFFF",
            fontWeight: 800,
            padding: "0 16px",
            font: "inherit",
            cursor: "pointer",
          }}
        >
          Buscar
        </button>
      </form>
      {msg && (
        <div
          role="status"
          style={{ background: "#FFFFFF", borderRadius: "12px", padding: "10px 12px" }}
        >
          {msg}
        </div>
      )}
      <div style={{ fontSize: "13px", color: "#7A5A55" }}>
        {rows.length === 100
          ? "Mostrando las 100 más recientes"
          : plural(rows.length, "cuenta", "cuentas")}
      </div>
      {rows.map((u) => {
        const st = SPACE[u.space];
        const isMe = u.id === admin.user.id;
        return (
          <div
            key={u.id}
            style={{
              background: "#FFFFFF",
              borderRadius: "18px",
              padding: "14px",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
              <b>
                {u.name}
                {isMe && " (tú)"}
                {u.disabledAt && " · desactivada"}
              </b>
              <span
                style={{
                  background: st.bg,
                  borderRadius: "999px",
                  padding: "2px 10px",
                  fontSize: "12px",
                  fontWeight: 800,
                  whiteSpace: "nowrap",
                }}
              >
                {st.label}
              </span>
            </div>
            <div style={{ fontSize: "13px", color: "#7A5A55", wordBreak: "break-all" }}>
              {u.email ?? "sin correo"} · se registró el {when(u.createdAt)}
              {u.partnerName && ` · con ${u.partnerName}`}
            </div>
            {!isMe && (
              <form
                action={setUserDisabledAction}
                style={{ display: "flex", gap: "8px", alignItems: "center", marginTop: "4px" }}
              >
                <input type="hidden" name="id" value={u.id} />
                <input type="hidden" name="q" value={q} />
                <input type="hidden" name="disable" value={u.disabledAt ? "0" : "1"} />
                {!u.disabledAt && (
                  <label
                    style={{
                      display: "flex",
                      gap: "6px",
                      alignItems: "center",
                      fontSize: "13px",
                      flex: 1,
                    }}
                  >
                    <input type="checkbox" name="confirm" value="1" required />
                    No podrá entrar a la app
                  </label>
                )}
                <button
                  type="submit"
                  style={{
                    minHeight: "40px",
                    borderRadius: "10px",
                    border: "1px solid #A03A69",
                    background: u.disabledAt ? "#A03A69" : "#FFFFFF",
                    color: u.disabledAt ? "#FFFFFF" : "#A03A69",
                    fontWeight: 800,
                    padding: "0 12px",
                    font: "inherit",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    marginLeft: u.disabledAt ? "auto" : undefined,
                  }}
                >
                  {u.disabledAt ? "Reactivar" : "Desactivar"}
                </button>
              </form>
            )}
            {!isMe && (
              <form
                action={deleteUserAction}
                style={{ display: "flex", gap: "8px", marginTop: "4px" }}
              >
                <input type="hidden" name="id" value={u.id} />
                <input type="hidden" name="q" value={q} />
                <input
                  name="confirm"
                  required
                  autoComplete="off"
                  placeholder={`Escribe ${CONFIRM_WORD}`}
                  aria-label={`Escribe ${CONFIRM_WORD} para borrar la cuenta de ${u.name}`}
                  style={{
                    flex: 1,
                    minHeight: "40px",
                    borderRadius: "10px",
                    border: "1px solid #E3D3CC",
                    padding: "0 10px",
                    font: "inherit",
                  }}
                />
                <button
                  type="submit"
                  style={{
                    minHeight: "40px",
                    borderRadius: "10px",
                    border: "none",
                    background: "#A33A2E",
                    color: "#FFFFFF",
                    fontWeight: 800,
                    padding: "0 12px",
                    font: "inherit",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  Borrar cuenta
                </button>
              </form>
            )}
          </div>
        );
      })}
    </div>
  );
}
