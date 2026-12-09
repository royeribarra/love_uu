"use client";

import { useRef } from "react";
import { useStored } from "@/lib/useStored";

/**
 * Foto de perfil. VISTA PREVIA: por ahora se guarda solo en este navegador (localStorage).
 * Se guarda por persona para poder probar «Conoce a…» entrando con los dos perfiles.
 * Pendiente para Royer: subirla al servidor y mostrarla también a la pareja.
 */
export const perfilFotoKey = (userId: string) => `loveuu:perfil-foto:${userId}`;

export function PerfilFoto({ name, userId }: { name: string; userId: string }) {
  const [src, setSrc] = useStored<string | null>(perfilFotoKey(userId), null);
  const input = useRef<HTMLInputElement>(null);

  function pick(file: File | undefined) {
    if (!file) return;
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      // Se reduce a 256 px para no ocupar espacio de más.
      const size = 256;
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      const ctx = c.getContext("2d")!;
      const s = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
      const data = c.toDataURL("image/jpeg", 0.85);
      URL.revokeObjectURL(url);
      setSrc(data);
    };
    img.src = url;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => input.current?.click()}
        aria-label={src ? "Cambiar tu foto" : "Agregar tu foto"}
        style={{
          position: "relative",
          width: "68px",
          height: "68px",
          borderRadius: "50%",
          border: "3px solid #FFFFFF",
          boxShadow: "0 0 0 2px #A03A69",
          background: "#E6DAD3",
          padding: 0,
          cursor: "pointer",
          flexShrink: 0,
          fontFamily: "var(--font-fredoka), sans-serif",
          fontWeight: 700,
          fontSize: "28px",
          color: "#A03A69",
        }}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt=""
            style={{
              width: "100%",
              height: "100%",
              borderRadius: "50%",
              objectFit: "cover",
              display: "block",
            }}
          />
        ) : (
          (name.trim()[0] ?? "Y").toUpperCase()
        )}
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            right: "-4px",
            bottom: "-4px",
            width: "26px",
            height: "26px",
            borderRadius: "50%",
            background: "#A03A69",
            color: "#FFFFFF",
            fontSize: "13px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "2px solid #F5EEEA",
          }}
        >
          📷
        </span>
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => pick(e.target.files?.[0])}
      />
    </>
  );
}
