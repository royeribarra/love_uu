"use client";

import Link from "next/link";
import type { Aviso } from "@/lib/avisos";
import { useAvisos, type AvisosCtx } from "./useAvisos";

/** Logo de Love uu en Inicio: abre la bandeja de notificaciones y muestra cuántas no leí. */
export function AvisosLogo({ avisos, ctx }: { avisos: Aviso[]; ctx: AvisosCtx }) {
  const { unread } = useAvisos(avisos, ctx);
  return (
    <Link
      href="/notificaciones"
      aria-label={unread ? `Notificaciones: ${unread} sin leer` : "Notificaciones"}
      style={{
        position: "relative",
        width: "44px",
        height: "44px",
        borderRadius: "11px",
        textDecoration: "none",
        background: "#A03A69",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {unread > 0 && (
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            top: "-7px",
            right: "-7px",
            minWidth: "20px",
            height: "20px",
            padding: "0 5px",
            boxSizing: "border-box",
            borderRadius: "10px",
            background: "#E8697D",
            border: "2px solid #F5EEEA",
            color: "#FFFFFF",
            fontSize: "11px",
            fontWeight: 800,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {unread > 9 ? "9+" : unread}
        </span>
      )}
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          fontFamily: "var(--font-fredoka), sans-serif",
          fontWeight: 700,
          fontSize: "17px",
          color: "#FFFFFF",
        }}
      >
        u
        <svg
          width="6"
          height="5"
          viewBox="0 0 20 18"
          aria-hidden="true"
          style={{ margin: "0 1px" }}
        >
          <path
            d="M10 17.5C10 17.5 0.5 11.5 0.5 5.6C0.5 2.6 2.9 0.5 5.6 0.5C7.5 0.5 9.1 1.6 10 3.2C10.9 1.6 12.5 0.5 14.4 0.5C17.1 0.5 19.5 2.6 19.5 5.6C19.5 11.5 10 17.5 10 17.5Z"
            fill="#E8697D"
          ></path>
        </svg>
        u
      </div>
    </Link>
  );
}
