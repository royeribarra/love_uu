"use client";

import Link from "next/link";
import { PREGUNTAS } from "@/lib/conoceme-preguntas";
import { avatarSrc } from "../animo/PerfilFoto";
import { LANGS, type Lang } from "@/lib/lenguaje-data";

/**
 * "Conoce a Ana": lo que tu pareja contó en Conóceme y su lenguaje del amor (si eligió mostrarlo).
 * VISTA PREVIA: se lee de este navegador con el id de la pareja, así que se ve al probar con los dos
 * perfiles en el mismo navegador. Pendiente para Royer: guardar Conóceme, el test y la foto en la
 * cuenta y leerlos de la base.
 */
const IDEAS: Record<Lang, string> = {
  palabras: "Un mensaje lindo en medio del día le llega mucho.",
  tiempo: "Planeen un rato solo para los dos, sin celular.",
  detalles: "Un detalle pequeño, sin motivo, le alegra el día.",
  ayuda: "Ofrécele una mano con algo que tenga pendiente.",
  contacto: "Un abrazo largo vale más que mil palabras.",
};

export default function ParejaClient({
  partner,
  partnerId,
  birthday,
  answers,
  partnerLang,
  partnerAvatar,
}: {
  partner: string;
  partnerId: string;
  birthday: string | null;
  /** Sus respuestas de Conóceme (de la base). */
  answers: Record<string, string>;
  /** Su lenguaje del amor, solo si eligió mostrarlo. */
  partnerLang: Lang | null;
  /** Versión de su foto de perfil (null = sin foto). */
  partnerAvatar: string | null;
}) {
  const photo = partnerAvatar ? avatarSrc(partnerId, partnerAvatar) : null;
  const top = partnerLang ?? undefined;

  return (
    <div
      style={{
        width: "100%",
        minHeight: "100dvh",
        boxSizing: "border-box",
        padding: "20px 20px 28px",
        background: "#F5EEEA",
        fontFamily: "var(--font-nunito), sans-serif",
        color: "#3B2220",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}
    >
      <Link
        href="/inicio"
        style={{
          alignSelf: "flex-start",
          minHeight: "44px",
          display: "flex",
          alignItems: "center",
          fontWeight: 800,
          color: "#A03A69",
          textDecoration: "none",
        }}
      >
        ‹ Inicio
      </Link>
      <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
        <div
          aria-hidden="true"
          style={{
            width: "68px",
            height: "68px",
            borderRadius: "50%",
            flexShrink: 0,
            background: photo ? `center / cover url(${photo})` : "#F7D5DC",
            boxShadow: "0 0 0 3px #FFFFFF, 0 0 0 5px #A03A69",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "var(--font-fredoka), sans-serif",
            fontWeight: 700,
            fontSize: "28px",
            color: "#A03A69",
          }}
        >
          {photo ? "" : partner.charAt(0).toUpperCase()}
        </div>
        <div style={{ minWidth: 0 }}>
          <h1
            style={{
              margin: 0,
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: 700,
              fontSize: "28px",
              lineHeight: 1.05,
            }}
          >
            {partner}
          </h1>
          {birthday && <div style={{ fontSize: "12px", color: "#7A5A55" }}>{birthday}</div>}
        </div>
      </div>

      {top ? (
        <div
          style={{
            background: "#A03A69",
            color: "#FFFFFF",
            borderRadius: "20px",
            padding: "14px 16px",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}
        >
          <div
            style={{
              fontSize: "11px",
              fontWeight: 800,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              opacity: 0.85,
            }}
          >
            Su lenguaje del amor
          </div>
          <div
            style={{
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: 600,
              fontSize: "21px",
            }}
          >
            {LANGS[top].emoji} {LANGS[top].name}
          </div>
          <div style={{ fontSize: "13px", lineHeight: 1.4 }}>Idea para hoy: {IDEAS[top]}</div>
        </div>
      ) : (
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: "20px",
            padding: "14px 16px",
            fontSize: "14px",
            lineHeight: 1.4,
          }}
        >
          💌 {partner} todavía no comparte su lenguaje del amor.{" "}
          <Link href="/lenguaje-amor" style={{ fontWeight: 800, color: "#A03A69" }}>
            Haz tú el test
          </Link>
        </div>
      )}

      <div style={{ background: "#FFFFFF", borderRadius: "20px", padding: "6px 16px 10px" }}>
        <h2
          style={{
            margin: 0,
            padding: "8px 0 2px",
            fontFamily: "var(--font-fredoka), sans-serif",
            fontWeight: 600,
            fontSize: "18px",
          }}
        >
          Conóceme
        </h2>
        {PREGUNTAS.map((p) => {
          const a = (answers[p.id] ?? "").trim();
          return (
            <div key={p.id} style={{ padding: "8px 0", borderBottom: "1px solid #F0E6E1" }}>
              <div style={{ fontSize: "12px", fontWeight: 800, color: "#7A5A55" }}>{p.q}</div>
              <div
                style={
                  a
                    ? { fontSize: "14px" }
                    : { fontSize: "14px", color: "#B5A29D", fontStyle: "italic" }
                }
              >
                {a || "Aún no responde"}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: "12px", color: "#7A5A55", textAlign: "center" }}>
        {partner} eligió mostrarte esto. Tú decides lo tuyo en{" "}
        <Link href="/animo#conoceme" style={{ color: "#A03A69", fontWeight: 800 }}>
          Yo › Conóceme
        </Link>
        .
      </div>
    </div>
  );
}
