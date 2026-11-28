"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BUZZ_PATTERNS, type BuzzPattern } from "@/lib/buzz";

type Incoming = { id: string; pattern: BuzzPattern; at: string };

/**
 * Avisa de los zumbidos de la pareja mientras la app está abierta: vibra (Android) y muestra
 * un aviso. Las notificaciones con la app cerrada llegarán con el push de la PWA.
 */
export function BuzzListener({ partner }: { partner: string }) {
  const [shown, setShown] = useState<Incoming | null>(null);
  const cursor = useRef<string | null>(null);
  const seen = useRef(new Set<string>());

  useEffect(() => {
    let stopped = false;
    let hideTimer: ReturnType<typeof setTimeout> | undefined;

    async function poll() {
      if (document.visibilityState !== "visible") return;
      try {
        const url = cursor.current
          ? `/api/buzz/poll?since=${encodeURIComponent(cursor.current)}`
          : "/api/buzz/poll";
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok || stopped) return;
        const data: { now: string; buzzes: Incoming[] } = await res.json();
        // Retrocedemos 5 s para no perder zumbidos por diferencia de reloj; `seen` evita repetirlos.
        cursor.current = new Date(new Date(data.now).getTime() - 5000).toISOString();
        const fresh = data.buzzes.filter((b) => !seen.current.has(b.id));
        fresh.forEach((b) => seen.current.add(b.id));
        const latest = fresh.at(-1);
        if (latest) {
          navigator.vibrate?.([...BUZZ_PATTERNS[latest.pattern].vibrate]);
          setShown(latest);
          clearTimeout(hideTimer);
          hideTimer = setTimeout(() => setShown(null), 6000);
        }
      } catch {
        /* sin red: se reintenta en el próximo ciclo */
      }
    }

    void poll();
    const id = setInterval(poll, 4000);
    return () => {
      stopped = true;
      clearInterval(id);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!shown) return null;
  return (
    <Link
      href="/zumbido"
      role="status"
      style={{
        position: "fixed",
        top: "12px",
        left: "50%",
        transform: "translateX(-50%)",
        width: "min(400px, calc(100vw - 24px))",
        boxSizing: "border-box",
        zIndex: 50,
        background: "#A03A69",
        color: "#FFFFFF",
        borderRadius: "18px",
        padding: "12px 16px",
        fontWeight: 800,
        textDecoration: "none",
        boxShadow: "0 6px 20px rgba(59,34,32,0.25)",
      }}
    >
      {partner} te envió «{BUZZ_PATTERNS[shown.pattern].name}»
    </Link>
  );
}
