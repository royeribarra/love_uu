"use client";

import { useRouter } from "next/navigation";

/** "‹ Volver": regresa a la pantalla anterior; si no hay historial, va a `fallback`. */
export function BackLink({ fallback }: { fallback: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => (window.history.length > 1 ? router.back() : router.push(fallback))}
      style={{
        alignSelf: "flex-start",
        minHeight: "44px",
        display: "flex",
        alignItems: "center",
        fontWeight: 800,
        background: "transparent",
        border: "none",
        padding: 0,
        color: "#A03A69",
        fontFamily: "inherit",
        fontSize: "inherit",
        cursor: "pointer",
      }}
    >
      ‹ Volver
    </button>
  );
}
