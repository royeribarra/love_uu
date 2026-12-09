"use client";

import { useEffect, useRef } from "react";

/** Hoja que sube desde abajo, con fondo oscuro. Se cierra tocando afuera o con Escape. */
export function Sheet({
  open,
  onClose,
  label,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  children: React.ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    box.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        background: "rgba(59,34,32,.45)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
      }}
    >
      <style>{`@keyframes sheet-up{from{transform:translateY(40px);opacity:0}}@media (prefers-reduced-motion: reduce){.sheet{animation:none!important}}`}</style>
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onClose}
        style={{
          position: "absolute",
          inset: 0,
          border: "none",
          background: "transparent",
          cursor: "pointer",
        }}
      />
      <div
        ref={box}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "440px",
          background: "#F5EEEA",
          borderRadius: "24px 24px 0 0",
          padding: "14px 20px calc(24px + env(safe-area-inset-bottom))",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          color: "#3B2220",
          fontFamily: "var(--font-nunito), sans-serif",
          animation: "sheet-up .25s ease-out",
          outline: "none",
        }}
      >
        <div
          aria-hidden="true"
          style={{
            alignSelf: "center",
            width: "40px",
            height: "4px",
            borderRadius: "2px",
            background: "#E3D3CC",
          }}
        />
        {children}
      </div>
    </div>
  );
}

export const sheetTitle = {
  margin: 0,
  fontFamily: "var(--font-fredoka), sans-serif",
  fontWeight: 600,
  fontSize: "22px",
  lineHeight: 1.15,
} as const;

const btnBase = {
  minHeight: "44px",
  borderRadius: "999px",
  fontFamily: "inherit",
  fontWeight: 800,
  fontSize: "14px",
  cursor: "pointer",
  padding: "0 16px",
} as const;
export const sheetPrimary = {
  ...btnBase,
  border: "none",
  background: "#A03A69",
  color: "#FFFFFF",
} as const;
export const sheetSecondary = {
  ...btnBase,
  border: "1px solid #E3D3CC",
  background: "#FFFFFF",
  color: "#3B2220",
} as const;
export const sheetInput = {
  flex: "1 1 auto",
  minWidth: 0,
  height: "44px",
  borderRadius: "12px",
  border: "1px solid #E3D3CC",
  background: "#FFFFFF",
  padding: "0 12px",
  fontFamily: "inherit",
  fontSize: "15px",
  color: "#3B2220",
  boxSizing: "border-box",
} as const;
export const sheetCard = {
  background: "#FFFFFF",
  borderRadius: "18px",
  padding: "12px 14px",
  display: "flex",
  flexDirection: "column",
  gap: "10px",
} as const;
