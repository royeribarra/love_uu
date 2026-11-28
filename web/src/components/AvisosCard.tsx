"use client";

import { useEffect, useState } from "react";
import { useInstall } from "@/components/InstallApp";
import { usePush } from "@/lib/use-push";

const KEY = "avisos-ocultos";

/** Invita a activar los avisos (o a instalar la app en iPhone). Se puede ocultar. */
export function AvisosCard({ publicKey }: { publicKey: string }) {
  const { status, enable } = usePush(publicKey);
  const { installed, ios } = useInstall();
  const [hidden, setHidden] = useState(true); // oculta hasta leer localStorage

  useEffect(() => {
    // Lee una preferencia del navegador al montar.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHidden(localStorage.getItem(KEY) === "1");
  }, []);

  const needsInstall = status === "unsupported" && ios && !installed;
  if (hidden || !(status === "off" || needsInstall)) return null;

  return (
    <div
      className="card"
      style={{
        background: "#F7D5DC",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        borderRadius: "20px",
        padding: "14px 16px",
      }}
    >
      <div
        style={{ fontFamily: "var(--font-fredoka), sans-serif", fontWeight: 600, fontSize: "17px" }}
      >
        {needsInstall ? "Instala la app para recibir avisos" : "No te pierdas un zumbido"}
      </div>
      <div style={{ fontSize: "13px", lineHeight: 1.4 }}>
        {needsInstall
          ? "Toca Compartir ⎋ y luego «Añadir a pantalla de inicio». Después podrás activar los avisos."
          : "Activa los avisos para enterarte de los zumbidos y de la pregunta del día, aunque la app esté cerrada."}
      </div>
      <div style={{ display: "flex", gap: "8px" }}>
        {!needsInstall && (
          <button
            type="button"
            onClick={() => enable()}
            style={{
              flex: 1,
              minHeight: "44px",
              border: "none",
              borderRadius: "999px",
              background: "#A03A69",
              color: "#FFFFFF",
              fontFamily: "inherit",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            Activar avisos
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            localStorage.setItem(KEY, "1");
            setHidden(true);
          }}
          style={{
            flex: needsInstall ? 1 : "0 0 auto",
            minHeight: "44px",
            padding: "0 16px",
            border: "1px solid #E3D3CC",
            borderRadius: "999px",
            background: "#FFFFFF",
            color: "#3B2220",
            fontFamily: "inherit",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Ahora no
        </button>
      </div>
    </div>
  );
}
