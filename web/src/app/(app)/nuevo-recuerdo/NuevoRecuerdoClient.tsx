"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createMemoryAction } from "@/app/(app)/acciones";
import { UPLOAD_ERRORS, uploadPhotoFile, type UploadError } from "@/lib/compress";

const MAX_PHOTOS = 10;

const styles = `
.ph{position:relative;aspect-ratio:1;border-radius:12px;background:#E6DAD3;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#7A5A55;overflow:hidden;border:none;padding:0}
.ph img{width:100%;height:100%;object-fit:cover;display:block}
.sel{outline:3px solid #A03A69;outline-offset:-3px}
.badge{position:absolute;top:6px;left:6px;width:22px;height:22px;border-radius:50%;background:#A03A69;color:#FFFFFF;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center}
.x{position:absolute;top:4px;right:4px;width:26px;height:26px;border-radius:50%;border:none;background:rgba(59,34,32,.75);color:#fff;font-size:14px;cursor:pointer;line-height:1}
.f{display:flex;flex-direction:column;gap:6px}
.f label{font-size:13px;font-weight:700}
.f input,.f textarea{border-radius:14px;border:1px solid #E3D3CC;background:#FFFFFF;padding:12px 14px;font-family:var(--font-nunito),sans-serif;font-size:16px;color:#3B2220;box-sizing:border-box;resize:none}
`;

type Picked = { key: string; file: File; url: string };

export default function NuevoRecuerdoClient({
  today,
  reviewed,
}: {
  today: string;
  reviewed: boolean;
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<Picked[]>([]);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(today);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Libera las vistas previas al salir.
  const urls = useRef<string[]>([]);
  useEffect(() => {
    const list = urls.current;
    return () => list.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  function onPick(files: FileList | null) {
    if (!files) return;
    const room = MAX_PHOTOS - picked.length;
    const next = Array.from(files)
      .slice(0, room)
      .map((file) => {
        const url = URL.createObjectURL(file);
        urls.current.push(url);
        return {
          key: `${file.name}-${file.size}-${Math.random().toString(36).slice(2)}`,
          file,
          url,
        };
      });
    setPicked((p) => [...p, ...next]);
    if (input.current) input.current.value = "";
  }

  async function save() {
    setError(null);
    if (!picked.length) return setError("Elige al menos una foto.");
    if (!title.trim()) return setError("Ponle un título al recuerdo.");

    const ids: string[] = [];
    let rejected = 0;
    let firstProblem: UploadError | null = null;
    for (let i = 0; i < picked.length; i++) {
      setBusy(`Subiendo foto ${i + 1} de ${picked.length}…`);
      const res = await uploadPhotoFile(picked[i].file);
      if (res.ok) ids.push(res.id);
      else if (res.reason === "rejected") rejected++;
      else {
        firstProblem ??= res.reason;
        break; // un problema que no es de contenido (red, espacio lleno) detiene todo
      }
    }

    if (firstProblem) {
      setBusy(null);
      setError(
        ids.length
          ? `${UPLOAD_ERRORS[firstProblem]} Se subieron ${ids.length}; vuelve a intentar con las demás.`
          : UPLOAD_ERRORS[firstProblem],
      );
      // Las ya subidas quedan sin recuerdo: se limpian solas más tarde.
      return;
    }
    if (ids.length === 0) {
      router.push(`/foto-rechazada?n=${rejected}&guardada=0`);
      return;
    }

    setBusy("Guardando recuerdo…");
    const res = await createMemoryAction({ title, note, occurredOn: date, photoIds: ids });
    if (!res.ok) {
      setBusy(null);
      setError(
        res.reason === "date"
          ? "La fecha no puede ser futura."
          : "No pudimos guardar el recuerdo. Inténtalo otra vez.",
      );
      return;
    }
    router.push(rejected ? `/foto-rechazada?n=${rejected}&guardada=1` : `/recuerdos`);
  }

  return (
    <>
      <style>{styles}</style>
      <div
        style={{
          width: "100%",
          minHeight: "100dvh",
          boxSizing: "border-box",
          padding: "28px 20px 24px",
          background: "#F5EEEA",
          fontFamily: "var(--font-nunito), sans-serif",
          color: "#3B2220",
          display: "flex",
          flexDirection: "column",
          gap: "14px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link
            href="/recuerdos"
            style={{
              minHeight: "44px",
              display: "flex",
              alignItems: "center",
              fontWeight: 800,
              textDecoration: "none",
            }}
          >
            ‹ Recuerdos
          </Link>
          <div style={{ fontSize: "12px", fontWeight: 800, color: "#7A5A55" }}>
            {picked.length} de {MAX_PHOTOS} fotos
          </div>
        </div>
        <h1
          style={{
            margin: 0,
            fontFamily: "var(--font-fredoka), sans-serif",
            fontWeight: 700,
            fontSize: "30px",
            lineHeight: 1.05,
          }}
        >
          Nuevo recuerdo
        </h1>

        <div
          style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "6px" }}
          role="group"
          aria-label="Fotos del recuerdo"
        >
          {picked.map((p, i) => (
            <div key={p.key} className="ph sel">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt={`Foto ${i + 1}`} />
              <span className="badge">{i + 1}</span>
              <button
                type="button"
                className="x"
                aria-label={`Quitar foto ${i + 1}`}
                disabled={!!busy}
                onClick={() => setPicked((l) => l.filter((x) => x.key !== p.key))}
              >
                ✕
              </button>
            </div>
          ))}
          {picked.length < MAX_PHOTOS && (
            <button
              type="button"
              className="ph"
              onClick={() => input.current?.click()}
              disabled={!!busy}
              aria-label="Agregar fotos"
              style={{ cursor: "pointer", fontSize: "28px" }}
            >
              +
            </button>
          )}
        </div>
        <input
          ref={input}
          id="fotos"
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => onPick(e.target.files)}
        />

        <div className="f">
          <label htmlFor="titulo">Título</label>
          <input
            id="titulo"
            type="text"
            maxLength={80}
            value={title}
            placeholder="Ceviche en Chorrillos"
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div className="f">
          <label htmlFor="fecha">Fecha</label>
          <input
            id="fecha"
            type="date"
            max={today}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div className="f">
          <label htmlFor="nota-rec">Nota (opcional)</label>
          <textarea
            id="nota-rec"
            rows={2}
            maxLength={500}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        <div
          style={{
            background: "#E6DAD3",
            borderRadius: "14px",
            padding: "10px 14px",
            fontSize: "12px",
            lineHeight: 1.45,
          }}
        >
          {reviewed
            ? "Las fotos se comprimen y pasan una revisión automática antes de guardarse. "
            : "Las fotos se comprimen antes de guardarse y solo las ven ustedes dos. "}
          {reviewed && (
            <Link href="/foto-rechazada" style={{ fontWeight: 800 }}>
              Qué pasa si una no se puede subir
            </Link>
          )}
        </div>

        {error && (
          <div role="alert" style={{ fontWeight: 700, color: "#A33A2E" }}>
            {error}
          </div>
        )}
        <button
          type="button"
          onClick={save}
          disabled={!!busy}
          style={{
            marginTop: "auto",
            minHeight: "52px",
            borderRadius: "999px",
            border: "none",
            background: "#A03A69",
            color: "#FFFFFF",
            fontFamily: "inherit",
            fontWeight: 800,
            fontSize: "16px",
            cursor: busy ? "default" : "pointer",
            opacity: busy ? 0.7 : 1,
          }}
        >
          {busy ?? "Guardar recuerdo"}
        </button>
      </div>
    </>
  );
}
