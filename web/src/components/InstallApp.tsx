"use client";

import { useEffect, useState } from "react";
import { isIOS, isStandalone } from "@/lib/use-push";

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

/** Estado de instalación y qué hacer para instalar la app en este dispositivo. */
export function useInstall() {
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);
  const [event, setEvent] = useState<InstallEvent | null>(null);

  useEffect(() => {
    // Lee el entorno del navegador al montar.
    /* eslint-disable react-hooks/set-state-in-effect */
    setInstalled(isStandalone());
    setIos(isIOS());
    /* eslint-enable react-hooks/set-state-in-effect */
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (!event) return;
    await event.prompt();
    const { outcome } = await event.userChoice;
    if (outcome === "accepted") setInstalled(true);
    setEvent(null);
  }

  return { installed, ios, canPrompt: !!event, install };
}

/** Fila de "Instalar la app" para Ajustes. */
export function InstallRow() {
  const { installed, ios, canPrompt, install } = useInstall();
  return (
    <div className="it" style={{ flexWrap: "wrap", padding: "10px 14px", rowGap: "6px" }}>
      <span>Instalar la app</span>
      {installed ? (
        <span className="v">Instalada ✓</span>
      ) : canPrompt ? (
        <button
          type="button"
          onClick={install}
          style={{
            border: "none",
            background: "#A03A69",
            color: "#FFFFFF",
            borderRadius: "999px",
            padding: "8px 16px",
            fontFamily: "inherit",
            fontWeight: 800,
            cursor: "pointer",
          }}
        >
          Instalar
        </button>
      ) : (
        <span className="v" style={{ textAlign: "right" }}>
          {ios ? "Compartir ⎋ › Añadir a pantalla de inicio" : "Menú del navegador › Instalar"}
        </span>
      )}
    </div>
  );
}
