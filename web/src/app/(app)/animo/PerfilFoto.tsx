"use client";
import { useRef, useState } from "react";

/**
 * Foto de perfil. Se reduce a 256 px en el celular y se sube a /api/avatar: queda privada, pasa
 * por la revisión de contenido y la ve también la pareja (en «Conoce a…»).
 */
export const avatarSrc = (userId: string, version: string) =>
  `/api/avatar/${userId}?v=${version}`;

const ERRORS: Record<string, string> = {
  rejected: "Esa foto no se puede usar. Prueba con otra.",
  unavailable: "No pudimos revisar la foto ahora. Inténtalo en un rato.",
  rate: "Espera unos segundos antes de cambiarla de nuevo.",
  size: "La foto es muy grande.",
  type: "Ese archivo no es una foto.",
};

export function PerfilFoto({
  name,
  userId,
  version: initial,
}: {
  name: string;
  userId: string;
  /** Versión de la foto guardada (null = sin foto). */
  version: string | null;
}) {
  const [version, setVersion] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const src = version ? avatarSrc(userId, version) : null;

  async function upload(blob: Blob) {
    setBusy(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", blob, "perfil.jpg");
      const res = await fetch("/api/avatar", { method: "POST", body: fd });
      const data = (await res.json().catch(() => ({}))) as { version?: string; error?: string };
      if (res.ok && data.version) setVersion(data.version);
      else setError(ERRORS[data.error ?? ""] ?? "No se pudo subir la foto.");
    } catch {
      setError("Sin conexión. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }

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
      URL.revokeObjectURL(url);
      // JPEG nuevo, sin los datos de la foto original (ubicación, cámara).
      c.toBlob((blob) => blob && upload(blob), "image/jpeg", 0.85);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setError(ERRORS.type);
    };
    img.src = url;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => input.current?.click()}
        aria-label={src ? "Cambiar tu foto" : "Agregar tu foto"}
        aria-busy={busy}
        disabled={busy}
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
          opacity: busy ? 0.6 : 1,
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
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = ""; // permite elegir la misma foto otra vez
        }}
      />
      {error && (
        <div role="alert" style={{ fontSize: "12px", fontWeight: 800, color: "#A33A2E" }}>
          {error}
        </div>
      )}
    </>
  );
}
