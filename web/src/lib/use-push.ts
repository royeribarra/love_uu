"use client";

import { useCallback, useEffect, useState } from "react";
import { subscribePushAction, unsubscribePushAction } from "@/app/(app)/acciones";

export type PushStatus =
  | "loading"
  | "unsupported" // el navegador no puede (p. ej. iPhone sin instalar la app)
  | "no-server" // el servidor no tiene claves VAPID
  | "blocked" // la persona rechazó el permiso en el navegador
  | "off"
  | "on";

function toKey(base64: string): Uint8Array<ArrayBuffer> {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4))
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const raw = atob(padded);
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

const canPush = () =>
  "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

export function isIOS() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent);
}
export function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

/** Activa y desactiva los avisos de este dispositivo. */
export function usePush(publicKey: string) {
  const [status, setStatus] = useState<PushStatus>("loading");
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!publicKey) return setStatus("no-server");
    if (!canPush()) return setStatus("unsupported");
    if (Notification.permission === "denied") return setStatus("blocked");
    try {
      const reg = await navigator.serviceWorker.register("/sw.js", {
        scope: "/",
        updateViaCache: "none",
      });
      await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub && Notification.permission === "granted") {
        // Re-sincroniza por si el navegador cambió el endpoint o se perdió en el servidor.
        void subscribePushAction(sub.toJSON(), navigator.userAgent);
        setStatus("on");
      } else setStatus("off");
    } catch {
      setStatus("unsupported");
    }
  }, [publicKey]);

  useEffect(() => {
    // Lee el estado del navegador al montar (no existe en el servidor).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);

  const enable = useCallback(async () => {
    setError(null);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus(permission === "denied" ? "blocked" : "off");
        return false;
      }
      const reg = await navigator.serviceWorker.ready;
      const sub =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: toKey(publicKey),
        }));
      const ok = await subscribePushAction(sub.toJSON(), navigator.userAgent);
      if (!ok) throw new Error("server");
      setStatus("on");
      return true;
    } catch {
      setError("No se pudieron activar los avisos. Inténtalo otra vez.");
      setStatus("off");
      return false;
    }
  }, [publicKey]);

  const disable = useCallback(async () => {
    setError(null);
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await unsubscribePushAction(sub.endpoint);
        await sub.unsubscribe();
      }
      setStatus("off");
    } catch {
      setError("No se pudieron desactivar los avisos.");
    }
  }, []);

  return { status, error, enable, disable };
}
