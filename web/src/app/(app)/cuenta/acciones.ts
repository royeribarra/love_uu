"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { signOut } from "@/auth";
import { getDb } from "@/db";
import { deleteAccount } from "@/lib/account";
import { cryptoEnabled } from "@/lib/crypto";
import {
  activateCycle,
  addPeriod,
  deactivateCycle,
  deletePeriod,
  setSuggestCare,
} from "@/lib/cycle";
import { sendToUser } from "@/lib/push";
import { requireAccount } from "@/lib/session";
import { getStorage } from "@/lib/storage";
import { firstName } from "@/lib/ui";

const field = (fd: FormData, name: string) => String(fd.get(name) ?? "");

/* ───────────── Registro de ciclo ───────────── */

export async function activateCycleAction(fd: FormData) {
  const state = await requireAccount();
  if (!cryptoEnabled()) redirect("/ciclo");
  const res = await activateCycle(await getDb(), {
    userId: state.user.id,
    acceptStorage: fd.get("accept") === "on",
    suggestCare: fd.get("suggest") === "on",
  });
  if (!res.ok) redirect("/ciclo?error=consent");
  redirect("/ciclo");
}

export async function addPeriodAction(start: string): Promise<"ok" | "date" | "limit" | "error"> {
  if (
    !z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .safeParse(start).success
  )
    return "date";
  const state = await requireAccount();
  const res = await addPeriod(await getDb(), { userId: state.user.id, start });
  if (!res.ok) return res.reason === "consent" ? "error" : res.reason;
  revalidatePath("/ciclo");
  return "ok";
}

export async function deletePeriodAction(id: string): Promise<boolean> {
  if (!z.uuid().safeParse(id).success) return false;
  const state = await requireAccount();
  const ok = await deletePeriod(await getDb(), state.user.id, id);
  if (ok) revalidatePath("/ciclo");
  return ok;
}

export async function setSuggestCareAction(value: boolean): Promise<void> {
  const state = await requireAccount();
  await setSuggestCare(await getDb(), state.user.id, value === true);
  revalidatePath("/ciclo");
  revalidatePath("/animo");
}

export async function deactivateCycleAction(): Promise<void> {
  const state = await requireAccount();
  await deactivateCycle(await getDb(), state.user.id);
  revalidatePath("/ciclo");
  revalidatePath("/animo");
  redirect("/ciclo");
}

/* ───────────── Borrar la cuenta ───────────── */

export async function deleteAccountAction(fd: FormData) {
  const state = await requireAccount();
  const db = await getDb();
  const who = firstName(state.user.name, "Tu pareja"); // antes de anonimizar el nombre
  const res = await deleteAccount(db, getStorage(), {
    userId: state.user.id,
    confirm: field(fd, "confirm"),
  });
  if (!res.ok) redirect("/borrar-cuenta?error=confirm");

  if (res.partnerId) {
    const partnerId = res.partnerId;
    after(() =>
      sendToUser(db, partnerId, {
        title: "Love uu",
        body: `${who} cerró su espacio compartido. Estamos aquí contigo.`,
        url: "/aviso-cierre",
        tag: "cierre",
        quiet: true,
      }),
    );
  }
  await signOut({ redirectTo: "/registro?cuenta=eliminada" });
}
