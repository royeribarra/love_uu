"use client";

import type { Aviso } from "@/lib/avisos";
import { useStored } from "@/lib/useStored";

export type AvisosCtx = {
  userId: string;
  partnerId: string;
  partner: string;
  startedOn: string;
  petName: string;
  today: string;
};

/**
 * Lleva cuáles avisos ya leí. La fecha de inicio propuesta y el nombre sugerido ya vienen del
 * servidor (couple_proposals), como el resto de la lista.
 * VISTA PREVIA: «leído» se guarda solo en este navegador.
 */
export function useAvisos(server: Aviso[], ctx: AvisosCtx) {
  const [read, setRead] = useStored<string[]>(`loveuu:avisos-leidos:${ctx.userId}`, []);
  const items = server;
  const unread = items.filter((a) => !read.includes(a.id)).length;
  return {
    items,
    unread,
    isRead: (id: string) => read.includes(id),
    markRead: (id: string) => !read.includes(id) && setRead([...read, id].slice(-200)),
    markAll: () => setRead([...new Set([...read, ...items.map((a) => a.id)])].slice(-200)),
  };
}
