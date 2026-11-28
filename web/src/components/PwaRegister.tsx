"use client";

import { useEffect } from "react";

/** Registra el service worker en cuanto se abre la app, para recibir avisos aunque esté cerrada. */
export function PwaRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch(() => {});
  }, []);
  return null;
}
