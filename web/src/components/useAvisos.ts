"use client";
import { useState, useTransition } from "react";
import { markAvisosReadAction } from "@/app/(app)/acciones";
import type { Aviso } from "@/lib/avisos";

export type AvisosCtx = {
  userId: string;
  partnerId: string;
  partner: string;
  startedOn: string;
  petName: string;
  today: string;
};

/**
 * Lleva cuáles avisos ya leí. Viene del servidor (notification_reads) y al marcar se guarda en la
 * cuenta, así lo leído en un celular también cuenta en el otro.
 */
export function useAvisos(server: Aviso[], _ctx: AvisosCtx) {
  void _ctx;
  const [read, setRead] = useState<Set<string>>(
    () => new Set(server.filter((a) => a.read).map((a) => a.id)),
  );
  const [, startTransition] = useTransition();
  const items = server;
  const unread = items.filter((a) => !read.has(a.id)).length;
  function save(ids: string[]) {
    const fresh = ids.filter((id) => !read.has(id));
    if (!fresh.length) return;
    setRead(new Set([...read, ...fresh]));
    startTransition(async () => {
      await markAvisosReadAction(fresh);
    });
  }
  return {
    items,
    unread,
    isRead: (id: string) => read.has(id),
    markRead: (id: string) => save([id]),
    markAll: () => save(items.map((a) => a.id)),
  };
}
