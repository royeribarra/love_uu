"use client";

import { isIOS, isStandalone, usePush } from "@/lib/use-push";

const HELP: Record<string, string> = {
  blocked: "Los avisos están bloqueados. Actívalos en la configuración del navegador.",
  "no-server": "Los avisos aún no están configurados en el servidor.",
};

/** Interruptor de "Avisos en este celular" para Ajustes. */
export function PushRow({ publicKey }: { publicKey: string }) {
  const { status, error, enable, disable } = usePush(publicKey);
  const needsInstall =
    status === "unsupported" && typeof window !== "undefined" && isIOS() && !isStandalone();
  const hint =
    HELP[status] ??
    (needsInstall
      ? "En iPhone primero instala la app en la pantalla de inicio."
      : status === "unsupported"
        ? "Este navegador no permite avisos."
        : null);

  return (
    <>
      <div className="it">
        <label htmlFor="push">Avisos en este celular</label>
        <input
          id="push"
          type="checkbox"
          checked={status === "on"}
          disabled={
            status === "loading" ||
            status === "unsupported" ||
            status === "blocked" ||
            status === "no-server"
          }
          onChange={(e) => (e.target.checked ? enable() : disable())}
        />
      </div>
      {(hint || error) && (
        <div
          role="status"
          style={{ padding: "0 14px 10px", fontSize: "12px", color: error ? "#A33A2E" : "#7A5A55" }}
        >
          {error ?? hint}
        </div>
      )}
    </>
  );
}
