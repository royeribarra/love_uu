"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteMemoryAction } from "@/app/(app)/acciones";

export default function DeleteMemoryButton({ id }: { id: string }) {
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState(false);
  const [pending, start] = useTransition();

  function remove() {
    start(async () => {
      const ok = await deleteMemoryAction(id).catch(() => false);
      if (ok) router.replace("/recuerdos");
      else setError(true);
    });
  }

  if (!confirm) {
    return (
      <button
        type="button"
        onClick={() => setConfirm(true)}
        style={{
          minHeight: "48px",
          borderRadius: "999px",
          border: "1px solid #E3D3CC",
          background: "#FFFFFF",
          color: "#A33A2E",
          fontFamily: "inherit",
          fontWeight: 800,
          cursor: "pointer",
        }}
      >
        Borrar este recuerdo
      </button>
    );
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      <div role="alert" style={{ fontWeight: 700, textAlign: "center" }}>
        {error
          ? "No se pudo borrar. Inténtalo otra vez."
          : "Se borra para los dos y no se puede recuperar. ¿Seguro?"}
      </div>
      <div style={{ display: "flex", gap: "8px" }}>
        <button
          type="button"
          onClick={() => setConfirm(false)}
          disabled={pending}
          style={{
            flex: 1,
            minHeight: "48px",
            borderRadius: "999px",
            border: "1px solid #E3D3CC",
            background: "#FFFFFF",
            fontFamily: "inherit",
            fontWeight: 800,
            cursor: "pointer",
          }}
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={remove}
          disabled={pending}
          style={{
            flex: 1,
            minHeight: "48px",
            borderRadius: "999px",
            border: "none",
            background: "#A33A2E",
            color: "#FFFFFF",
            fontFamily: "inherit",
            fontWeight: 800,
            cursor: "pointer",
          }}
        >
          Sí, borrar
        </button>
      </div>
    </div>
  );
}
