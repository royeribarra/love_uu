"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  saveChatPhotoAction,
  sendMessageAction,
  sendPhotoMessageAction,
} from "@/app/(app)/acciones";
import { BottomNav } from "@/components/BottomNav";
import { BUZZ_PATTERNS } from "@/lib/buzz";
import { MAX_MESSAGE, type ChatItem } from "@/lib/chat";
import { UPLOAD_ERRORS, uploadPhotoFile } from "@/lib/compress";
import { dayMonthEs, timeLima } from "@/lib/dates";

const styles = `
.her{align-self:flex-start;max-width:76%;background:#FFFFFF;border-radius:18px 18px 18px 6px;padding:10px 14px;font-size:15px;line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere}
.me{align-self:flex-end;max-width:76%;background:#A03A69;color:#FFFFFF;border-radius:18px 18px 6px 18px;padding:10px 14px;font-size:15px;line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere}
.me.sending{opacity:.6}
.time{font-size:11px;color:#7A5A55;align-self:center}
.ib{width:44px;height:44px;border-radius:50%;border:none;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0}
.ib:disabled{opacity:.5;cursor:default}
`;

const TZ = "America/Lima";
const dayKey = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: TZ });
const hour = (iso: string) => timeLima(iso);
function dayLabel(key: string, today: string, yesterday: string) {
  if (key === today) return "Hoy";
  if (key === yesterday) return "Ayer";
  return dayMonthEs(key);
}

function merge(list: ChatItem[], incoming: ChatItem[]) {
  const ids = new Set(list.map((i) => i.id));
  const fresh = incoming.filter((i) => !ids.has(i.id));
  if (!fresh.length) return list;
  return [...list, ...fresh].sort((a, b) => a.at.localeCompare(b.at));
}

type Pending = { tempId: string; body: string };
type Props = { initial: ChatItem[]; partner: string; status: string | null };

export default function ChatClient({ initial, partner, status }: Props) {
  const [items, setItems] = useState(initial);
  const [pendingMsgs, setPendingMsgs] = useState<Pending[]>([]);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [savedPhotos, setSavedPhotos] = useState<Record<string, string>>({});
  const fileInput = useRef<HTMLInputElement>(null);
  const [, start] = useTransition();
  const [now] = useState(() => Date.now());
  const listRef = useRef<HTMLDivElement>(null);
  const lastAt = useRef(initial.at(-1)?.at ?? null);

  useEffect(() => {
    lastAt.current = items.at(-1)?.at ?? lastAt.current;
  }, [items]);

  // Consulta mensajes nuevos cada 3 s con la pantalla visible.
  useEffect(() => {
    let stopped = false;
    async function poll() {
      if (document.visibilityState !== "visible") return;
      try {
        // 5 s atrás para no perder mensajes por diferencia de reloj; `merge` evita duplicados.
        const after = lastAt.current
          ? new Date(new Date(lastAt.current).getTime() - 5000).toISOString()
          : "";
        const res = await fetch(
          `/api/chat/poll${after ? `?after=${encodeURIComponent(after)}` : ""}`,
          {
            cache: "no-store",
          },
        );
        if (!res.ok || stopped) return;
        const data: { items: ChatItem[] } = await res.json();
        setItems((list) => merge(list, data.items));
      } catch {
        /* sin red: se reintenta */
      }
    }
    const id = setInterval(poll, 3000);
    return () => {
      stopped = true;
      clearInterval(id);
    };
  }, []);

  // Baja al último mensaje cuando llega uno nuevo.
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [items.length, pendingMsgs.length]);

  function send() {
    const body = text.trim();
    if (!body) return;
    const tempId = `tmp-${Math.random().toString(36).slice(2)}`;
    setText("");
    setError(null);
    setPendingMsgs((p) => [...p, { tempId, body }]);
    start(async () => {
      const saved = await sendMessageAction(body).catch(() => null);
      setPendingMsgs((p) => p.filter((m) => m.tempId !== tempId));
      if (saved) setItems((list) => merge(list, [saved]));
      else {
        setError("No se pudo enviar. Inténtalo otra vez.");
        setText(body);
      }
    });
  }

  async function sendPhoto(file: File | undefined) {
    if (!file) return;
    setError(null);
    setUploading(true);
    const up = await uploadPhotoFile(file);
    if (!up.ok) {
      setUploading(false);
      // En el chat una foto rechazada no abre otra pantalla: se avisa aquí mismo.
      setError(
        up.reason === "rejected"
          ? "Esa foto no se pudo enviar: la revisión detectó contenido no permitido."
          : UPLOAD_ERRORS[up.reason],
      );
      return;
    }
    const saved = await sendPhotoMessageAction(up.id).catch(() => null);
    setUploading(false);
    if (saved) setItems((list) => merge(list, [saved]));
    else setError("No se pudo enviar la foto. Inténtalo otra vez.");
  }

  async function saveToMemories(messageId: string) {
    const id = await saveChatPhotoAction(messageId).catch(() => null);
    if (id) setSavedPhotos((m) => ({ ...m, [messageId]: id }));
    else setError("No se pudo guardar en recuerdos.");
  }

  const today = dayKey(new Date(now).toISOString());
  const yesterday = dayKey(new Date(now - 86_400_000).toISOString());

  return (
    <>
      <style>{styles}</style>
      <div
        style={{
          width: "100%",
          height: "100dvh",
          boxSizing: "border-box",
          padding: "28px 20px 12px",
          background: "#F5EEEA",
          fontFamily: "var(--font-nunito), sans-serif",
          color: "#3B2220",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            paddingBottom: "10px",
            borderBottom: "1px solid #E3D3CC",
          }}
        >
          <div
            aria-hidden="true"
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "50%",
              background: "#F4C1CB",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: 700,
              fontSize: "18px",
              color: "#A03A69",
            }}
          >
            {partner.charAt(0).toUpperCase()}
          </div>
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
            <h1
              style={{
                margin: 0,
                fontFamily: "var(--font-fredoka), sans-serif",
                fontWeight: 600,
                fontSize: "20px",
              }}
            >
              {partner}
            </h1>
            {status && <div style={{ fontSize: "12px", color: "#7A5A55" }}>{status}</div>}
          </div>
          <div style={{ fontSize: "11px", fontWeight: 800, color: "#7A5A55", textAlign: "right" }}>
            Solo ustedes
            <br />
            dos
          </div>
        </div>

        <div
          ref={listRef}
          aria-live="polite"
          style={{
            flex: "1 1 0",
            minHeight: 0,
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          {items.length === 0 && pendingMsgs.length === 0 && (
            <div className="time" style={{ marginTop: "auto", marginBottom: "auto" }}>
              Escríbele algo bonito a {partner} 💛
            </div>
          )}
          {items.map((it, i) => {
            const key = dayKey(it.at);
            const sep = i === 0 || dayKey(items[i - 1].at) !== key;
            return (
              <div key={it.id} style={{ display: "contents" }}>
                {sep && <div className="time">{dayLabel(key, today, yesterday)}</div>}
                {it.kind === "text" ? (
                  <div className={it.mine ? "me" : "her"} title={hour(it.at)}>
                    {it.body}
                  </div>
                ) : it.kind === "photo" ? (
                  <div
                    className={it.mine ? "me" : "her"}
                    style={{ padding: "6px" }}
                    title={hour(it.at)}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/api/fotos/${it.photoId}`}
                      alt={it.caption ?? "Foto del chat"}
                      loading="lazy"
                      style={{
                        display: "block",
                        width: "100%",
                        maxHeight: "260px",
                        objectFit: "cover",
                        borderRadius: "14px",
                        background: "#E6DAD3",
                      }}
                    />
                    {it.caption && <div style={{ padding: "6px 8px 2px" }}>{it.caption}</div>}
                    <div style={{ padding: "4px 8px 2px", fontSize: "12px", fontWeight: 800 }}>
                      {savedPhotos[it.id] ? (
                        <Link
                          href={`/recuerdos/${savedPhotos[it.id]}`}
                          style={{ color: "inherit" }}
                        >
                          Guardada en recuerdos ✓
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => saveToMemories(it.id)}
                          style={{
                            background: "none",
                            border: "none",
                            padding: 0,
                            font: "inherit",
                            color: "inherit",
                            textDecoration: "underline",
                            cursor: "pointer",
                          }}
                        >
                          Guardar en recuerdos
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div
                    style={{
                      alignSelf: "center",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      background: "#E6DAD3",
                      borderRadius: "999px",
                      padding: "8px 14px",
                      fontSize: "13px",
                      fontWeight: 800,
                    }}
                  >
                    <span
                      style={{ display: "flex", alignItems: "center", gap: "3px" }}
                      aria-hidden="true"
                    >
                      {BUZZ_PATTERNS[it.pattern].bars.map((w, i) => (
                        <i
                          key={i}
                          style={{
                            display: "block",
                            width: w === 0 ? 6 : Math.round(w * 0.7),
                            height: 7,
                            borderRadius: 4,
                            background: w === 0 ? "transparent" : "#A03A69",
                          }}
                        />
                      ))}
                    </span>
                    {it.mine ? "Enviaste" : `${partner} te mandó`} «{BUZZ_PATTERNS[it.pattern].name}
                    » · {hour(it.at)}
                  </div>
                )}
              </div>
            );
          })}
          {uploading && <div className="me sending">Enviando foto…</div>}
          {pendingMsgs.map((m) => (
            <div key={m.tempId} className="me sending">
              {m.body}
            </div>
          ))}
        </div>

        {error && (
          <div role="alert" className="time" style={{ color: "#A33A2E", fontWeight: 800 }}>
            {error}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          style={{ display: "flex", alignItems: "center", gap: "8px" }}
        >
          <button
            type="button"
            className="ib"
            aria-label="Enviar foto"
            disabled={uploading}
            onClick={() => fileInput.current?.click()}
            style={{ background: "#FFFFFF", border: "1px solid #E3D3CC" }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              aria-hidden="true"
              fill="none"
              stroke="#3B2220"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2.5" y="4" width="15" height="12" rx="2.5" />
              <circle cx="7.5" cy="8.5" r="1.5" />
              <path d="M17.5 13 L13 9 L5 16" />
            </svg>
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            hidden
            data-testid="foto-chat"
            onChange={(e) => {
              void sendPhoto(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <label htmlFor="mensaje" style={{ position: "absolute", left: "-9999px" }}>
            Mensaje
          </label>
          <input
            id="mensaje"
            type="text"
            autoComplete="off"
            enterKeyHint="send"
            maxLength={MAX_MESSAGE}
            placeholder="Escribe un mensaje…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            style={{
              flex: "1 1 0",
              minWidth: 0,
              height: "44px",
              borderRadius: "999px",
              border: "1px solid #E3D3CC",
              background: "#FFFFFF",
              padding: "0 16px",
              fontFamily: "var(--font-nunito), sans-serif",
              fontSize: "16px",
              color: "#3B2220",
              boxSizing: "border-box",
            }}
          />
          {text.trim() ? (
            <button
              type="submit"
              className="ib"
              aria-label="Enviar mensaje"
              style={{ background: "#A03A69", color: "#FFFFFF", fontWeight: 800, fontSize: "18px" }}
            >
              ➤
            </button>
          ) : (
            <Link
              href="/zumbido"
              className="ib"
              aria-label="Enviar zumbido"
              style={{ background: "#A03A69", textDecoration: "none" }}
            >
              <span style={{ display: "flex", gap: "3px" }} aria-hidden="true">
                <i
                  style={{
                    display: "block",
                    width: 9,
                    height: 7,
                    borderRadius: 4,
                    background: "#FFFFFF",
                  }}
                />
                <i
                  style={{
                    display: "block",
                    width: 9,
                    height: 7,
                    borderRadius: 4,
                    background: "#FFFFFF",
                  }}
                />
              </span>
            </Link>
          )}
        </form>
        <BottomNav active="/chat" />
      </div>
    </>
  );
}
