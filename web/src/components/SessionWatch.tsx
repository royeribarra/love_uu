"use client";
import { useEffect } from "react";

const CHANNEL = "loveuu-sesion";

/**
 * Se monta en /registro?salio=1, es decir, cuando el cierre de sesión ya terminó y la cookie
 * ya no existe. Avisar antes sería un error: otra pestaña podría pedir una página con la
 * cookie todavía viva y renovar la sesión.
 */
export function AnnounceSignOut() {
  useEffect(() => {
    try {
      const ch = new BroadcastChannel(CHANNEL);
      ch.postMessage("signout");
      ch.close();
    } catch {
      // Navegador sin BroadcastChannel: las demás pestañas lo notan al volver a verse.
    }
    window.history.replaceState(null, "", "/registro"); // que recargar no vuelva a avisar
  }, []);
  return null;
}

/**
 * La sesión es una cookie del navegador: al cerrarla en una pestaña, las demás ya no tienen
 * sesión, pero siguen mostrando la página que tenían abierta. Esto las manda a /registro
 * en cuanto otra pestaña cierra sesión o cuando vuelven a estar visibles sin sesión.
 * Consultar /api/auth/session también renueva la cookie de sesión (JWT de 30 días).
 */
export function SessionWatch() {
  useEffect(() => {
    const leave = () => window.location.replace("/registro");
    let ch: BroadcastChannel | null = null;
    try {
      ch = new BroadcastChannel(CHANNEL);
      ch.onmessage = (e) => e.data === "signout" && leave();
    } catch {}
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/auth/session", { cache: "no-store" });
        if (res.ok && (await res.json()) === null) leave();
      } catch {
        // Sin conexión: no se hace nada.
      }
    };
    document.addEventListener("visibilitychange", check);
    // Además, una vez por hora al abrir la app: así la sesión se renueva (el proxy ya no lo hace).
    const KEY = "loveuu:sesion-revisada";
    const last = Number(sessionStorage.getItem(KEY) ?? 0);
    const timer =
      Date.now() - last > 3_600_000
        ? setTimeout(() => {
            sessionStorage.setItem(KEY, String(Date.now()));
            void check();
          }, 5_000)
        : undefined;
    return () => {
      ch?.close();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);
  return null;
}
