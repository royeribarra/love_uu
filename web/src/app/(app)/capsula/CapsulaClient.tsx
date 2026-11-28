"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  deleteMyUploadsAction,
  proposeReturnAction,
  withdrawReturnAction,
} from "@/app/(app)/modo-yo/acciones";
import { plural } from "@/lib/ui";

type Props = {
  daysLeft: number;
  photos: number;
  answers: number;
  partner: string;
  initialProposed: boolean;
  canReturn: boolean;
  support: string | null;
};

const opt = {
  background: "#FFFFFF",
  borderRadius: "18px",
  padding: "14px 16px",
  display: "flex",
  flexDirection: "column",
  gap: "4px",
  textAlign: "left",
  fontFamily: "inherit",
  color: "#24464F",
  border: "none",
  width: "100%",
} as const;

export default function CapsulaClient({
  daysLeft,
  photos,
  answers,
  partner,
  initialProposed,
  canReturn,
  support,
}: Props) {
  const router = useRouter();
  const [proposed, setProposed] = useState(initialProposed);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleted, setDeleted] = useState<{ photos: number; memories: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function propose() {
    setError(null);
    start(async () => {
      const res = await proposeReturnAction().catch(() => ({ ok: false, reopened: false }));
      if (!res.ok) return setError("No se pudo enviar. Inténtalo otra vez.");
      if (res.reopened) router.replace("/inicio");
      else setProposed(true);
    });
  }

  function withdraw() {
    start(async () => {
      await withdrawReturnAction();
      setProposed(false);
    });
  }

  function wipe() {
    setError(null);
    start(async () => {
      try {
        setDeleted(await deleteMyUploadsAction());
        setConfirmDelete(false);
        router.refresh();
      } catch {
        setError("No se pudo borrar. Inténtalo otra vez.");
      }
    });
  }

  return (
    <>
      <div
        style={{
          background: "#24464F",
          color: "#FFFFFF",
          borderRadius: "24px",
          padding: "22px 20px",
          display: "flex",
          flexDirection: "column",
          gap: "6px",
        }}
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.6"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <rect x="5" y="11" width="14" height="9" rx="2" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
        <h1
          style={{
            margin: 0,
            fontFamily: "var(--font-fredoka), sans-serif",
            fontWeight: 700,
            fontSize: "24px",
          }}
        >
          Cápsula de recuerdos
        </h1>
        <div
          style={{
            fontFamily: "var(--font-fredoka), sans-serif",
            fontWeight: 700,
            fontSize: "40px",
            lineHeight: 1,
          }}
        >
          {plural(daysLeft, "día", "días")}
        </div>
        <div style={{ fontSize: "13px", opacity: 0.9 }}>
          para decidir · {plural(photos, "foto", "fotos")} y{" "}
          {plural(answers, "respuesta", "respuestas")} guardadas
        </div>
      </div>
      <div className="tiny" style={{ textAlign: "center" }}>
        Nadie puede ver los recuerdos mientras la cápsula está cerrada, ni tú ni {partner}.
      </div>

      {!canReturn ? (
        <div style={opt} role="status">
          <b style={{ fontSize: "15px" }}>No se puede reabrir</b>
          <span style={{ fontSize: "13px", lineHeight: 1.45, color: "#5F6A6D" }}>
            La otra persona ya no está en el espacio, así que no se puede volver a abrir.
          </span>
        </div>
      ) : !proposed ? (
        <button
          type="button"
          style={{ ...opt, cursor: "pointer" }}
          onClick={propose}
          disabled={pending}
        >
          <b style={{ fontSize: "15px" }}>Proponer volver</b>
          <span style={{ fontSize: "13px", lineHeight: 1.45, color: "#5F6A6D" }}>
            Si {partner} también dice que sí, se reabre todo tal como estaba.
          </span>
        </button>
      ) : (
        <div style={{ ...opt, background: "#DCE6E8" }}>
          <b style={{ fontSize: "15px" }}>Propuesta enviada</b>
          <span style={{ fontSize: "13px", lineHeight: 1.45 }} role="status">
            {partner} no sabrá que la enviaste a menos que también proponga volver.
          </span>
          <button
            type="button"
            onClick={withdraw}
            disabled={pending}
            style={{
              alignSelf: "flex-start",
              marginTop: "4px",
              background: "none",
              border: "none",
              padding: 0,
              font: "inherit",
              fontSize: "13px",
              fontWeight: 800,
              textDecoration: "underline",
              color: "#24464F",
              cursor: "pointer",
            }}
          >
            Retirar propuesta
          </button>
        </div>
      )}

      <div style={opt}>
        <b style={{ fontSize: "15px" }}>Dejar que se archive</b>
        <span style={{ fontSize: "13px", lineHeight: 1.45, color: "#5F6A6D" }}>
          Al día 30 se archiva por 2 años. Solo recuperas lo que subiste tú, con una solicitud
          formal{support ? <> (escribe a {support})</> : null}. No tienes que hacer nada.
        </span>
      </div>

      {deleted ? (
        <div style={{ ...opt, background: "#DCE6E8" }} role="status">
          <b style={{ fontSize: "15px" }}>Listo</b>
          <span style={{ fontSize: "13px", lineHeight: 1.45 }}>
            Se borraron {plural(deleted.photos, "foto", "fotos")} y{" "}
            {plural(deleted.memories, "recuerdo", "recuerdos")} que subiste tú.
          </span>
        </div>
      ) : !confirmDelete ? (
        <button
          type="button"
          style={{ ...opt, cursor: "pointer" }}
          onClick={() => setConfirmDelete(true)}
        >
          <b style={{ fontSize: "15px", color: "#A33A2E" }}>Borrar ahora lo que subí</b>
          <span style={{ fontSize: "13px", lineHeight: 1.45, color: "#5F6A6D" }}>
            Se elimina para siempre. Te pediremos confirmarlo.
          </span>
        </button>
      ) : (
        <div
          style={{ ...opt, border: "2px solid #A33A2E" }}
          role="alertdialog"
          aria-label="Confirmar borrado"
        >
          <b style={{ fontSize: "15px" }}>¿Seguro que quieres borrarlo?</b>
          <span style={{ fontSize: "13px", lineHeight: 1.45 }}>
            Se borran para siempre todas las fotos y los recuerdos que subiste tú. No se puede
            deshacer, ni siquiera si después vuelven. Lo que subió {partner} no se toca.
          </span>
          <div style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
            <button
              type="button"
              className="pill soft"
              style={{ flex: 1 }}
              onClick={() => setConfirmDelete(false)}
              disabled={pending}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="pill"
              style={{ flex: 1, background: "#A33A2E", color: "#FFFFFF", border: "none" }}
              onClick={wipe}
              disabled={pending}
            >
              Sí, borrar
            </button>
          </div>
        </div>
      )}

      {error && (
        <div role="alert" style={{ fontWeight: 700, color: "#A33A2E" }}>
          {error}
        </div>
      )}
    </>
  );
}
