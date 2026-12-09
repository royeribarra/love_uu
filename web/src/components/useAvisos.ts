"use client";

import { useMemo } from "react";
import type { Aviso } from "@/lib/avisos";
import { dayMonthEs } from "@/lib/dates";
import { useStored } from "@/lib/useStored";
import { fechaKey } from "./FechaInicio";
import { nombreKey } from "./NombreMascota";

export type AvisosCtx = {
  userId: string;
  partnerId: string;
  partner: string;
  startedOn: string;
  petName: string;
  today: string;
};

/**
 * Junta los avisos del servidor con los que hoy viven solo en este navegador (la fecha de
 * inicio que propuso la pareja y el nombre que sugirió para la mascota) y lleva cuáles ya leí.
 * VISTA PREVIA: «leído» se guarda solo en este navegador.
 */
export function useAvisos(server: Aviso[], ctx: AvisosCtx) {
  const [fecha] = useStored<string | null>(fechaKey(ctx.partnerId), null);
  const [nombre] = useStored<string | null>(nombreKey(ctx.partnerId), null);
  const [read, setRead] = useStored<string[]>(`loveuu:avisos-leidos:${ctx.userId}`, []);

  const items = useMemo(() => {
    const local: Aviso[] = [];
    if (fecha && fecha !== ctx.startedOn) {
      local.push({
        id: `fecha-${fecha}`,
        emoji: "🗓️",
        who: ctx.partner,
        text: `dice que empezaron el ${dayMonthEs(fecha)}. ¿Cuál es la correcta?`,
        at: ctx.today,
        href: "/inicio",
      });
    }
    if (nombre && nombre !== ctx.petName) {
      local.push({
        id: `nombre-${nombre}`,
        emoji: "🐾",
        who: ctx.partner,
        text: `sugiere llamar a ${ctx.petName} «${nombre}»`,
        at: ctx.today,
        href: "/inicio",
      });
    }
    return [...local, ...server];
  }, [server, fecha, nombre, ctx.partner, ctx.startedOn, ctx.petName, ctx.today]);

  const unread = items.filter((a) => !read.includes(a.id)).length;
  return {
    items,
    unread,
    isRead: (id: string) => read.includes(id),
    markRead: (id: string) => !read.includes(id) && setRead([...read, id].slice(-200)),
    markAll: () => setRead([...new Set([...read, ...items.map((a) => a.id)])].slice(-200)),
  };
}
