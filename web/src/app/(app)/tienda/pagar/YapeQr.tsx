"use client";

import { useState } from "react";

/**
 * Muestra el QR de Yape de quien cobra. La imagen es `public/yape-qr.png` (la subes tú).
 * Si todavía no existe, se muestra el número para yapear a mano.
 */
export default function YapeQr({ number, holder }: { number?: string; holder?: string }) {
  const [missing, setMissing] = useState(false);
  if (missing) {
    return (
      <div
        role="img"
        aria-label="El QR de Yape aún no está disponible"
        style={{
          width: "200px",
          height: "200px",
          borderRadius: "16px",
          background: "#E6DAD3",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "16px",
          boxSizing: "border-box",
          fontSize: "13px",
          fontWeight: 700,
          color: "#7A5A55",
        }}
      >
        {number ? "Yapea al número de abajo" : "El QR aún no está configurado"}
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/yape-qr.png"
      alt={`QR de Yape${holder ? ` de ${holder}` : ""}`}
      width={220}
      height={220}
      onError={() => setMissing(true)}
      style={{ borderRadius: "16px", background: "#FFFFFF", objectFit: "contain" }}
    />
  );
}
