"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { deleteAccount } from "@/lib/account";
import { FEATURE_IDS, notifyFeatureLaunch } from "@/lib/proximamente";
import { markFeedbackRead } from "@/lib/feedback";
import { setAccountDisabled } from "@/lib/account-status";
import { approvePayment, rejectPayment } from "@/lib/payments";
import { sendToPartner, sendToUser } from "@/lib/push";
import { requireAdmin } from "@/lib/session";
import { PRODUCTS, REJECT_REASONS } from "@/lib/shop";
import { getStorage } from "@/lib/storage";
import { firstName } from "@/lib/ui";

const field = (fd: FormData, name: string) => String(fd.get(name) ?? "");

export async function approvePaymentAction(fd: FormData) {
  const admin = await requireAdmin(); // se comprueba aquí también: el botón no es una barrera
  const id = z.uuid().safeParse(field(fd, "id"));
  if (!id.success) redirect("/admin/pagos");
  const db = await getDb();
  const res = await approvePayment(db, { paymentId: id.data, adminId: admin.user.id });
  if (res.ok && !res.already) {
    const p = res.payment;
    const product = PRODUCTS[p.product];
    const body =
      product.kind === "plus"
        ? "¡Ya son Love uu Plus! 💛"
        : `Sumaron ${product.credits} créditos a su cuenta 💛`;
    after(async () => {
      await sendToUser(db, p.userId, {
        title: "Love uu",
        body,
        url: "/suscripcion-lista",
        tag: "pago",
      });
      await sendToPartner(db, p.coupleId, p.userId, {
        title: "Love uu",
        body,
        url: "/tienda",
        tag: "pago",
      });
    });
  }
  revalidatePath("/admin/pagos");
  redirect("/admin/pagos");
}

export async function rejectPaymentAction(fd: FormData) {
  const admin = await requireAdmin();
  const id = z.uuid().safeParse(field(fd, "id"));
  const reason = z.enum(REJECT_REASONS).safeParse(field(fd, "reason"));
  if (!id.success || !reason.success) redirect("/admin/pagos");
  const db = await getDb();
  const res = await rejectPayment(db, {
    paymentId: id.data,
    adminId: admin.user.id,
    reason: reason.data,
  });
  if (res.ok) {
    const p = res.payment;
    after(() =>
      sendToUser(db, p.userId, {
        title: "Love uu",
        body: "No pudimos verificar tu pago. Mira el motivo y vuelve a intentarlo.",
        url: "/suscripcion-lista",
        tag: "pago",
      }),
    );
  }
  revalidatePath("/admin/pagos");
  redirect("/admin/pagos");
}

/* ───────────── Usuarios ───────────── */

/**
 * Borra una cuenta con la misma lógica que "Borrar mi cuenta": anonimiza la fila, borra lo
 * personal, conserva los pagos y, si el espacio estaba activo, avisa con cuidado a la pareja.
 */
export async function deleteUserAction(fd: FormData) {
  const admin = await requireAdmin(); // se comprueba aquí también: el formulario no es una barrera
  const id = z.uuid().safeParse(field(fd, "id"));
  const q = field(fd, "q").slice(0, 80);
  const back = (msg: string) =>
    redirect(`/admin/usuarios?${new URLSearchParams({ ...(q ? { q } : {}), msg })}`);
  if (!id.success) return back("error");
  if (id.data === admin.user.id) return back("self"); // así no te quedas fuera del panel
  const db = await getDb();
  const [target] = await db
    .select({ name: users.name })
    .from(users)
    .where(eq(users.id, id.data))
    .limit(1);
  const who = firstName(target?.name, "Tu pareja");
  const res = await deleteAccount(db, getStorage(), {
    userId: id.data,
    confirm: field(fd, "confirm"),
  });
  if (!res.ok) return back(res.reason === "confirm" ? "confirm" : "error");
  // Registro mínimo en el log, sin datos personales.
  console.info(`[admin] cuenta ${id.data} borrada por ${admin.user.id}`);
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
  revalidatePath("/admin/usuarios");
  return back("ok");
}

/* ───────────── Pedidos «Avísame» ───────────── */

/** Avisa con un push a quienes pidieron la función, una sola vez por persona. */
export async function notifyFeatureAction(fd: FormData) {
  const admin = await requireAdmin(); // se comprueba aquí también: el formulario no es una barrera
  const id = z.enum(FEATURE_IDS).safeParse(field(fd, "id"));
  if (!id.success || field(fd, "confirm") !== "1") redirect("/admin/pedidos");
  const db = await getDb();
  const res = await notifyFeatureLaunch(db, id.data, (userId, payload) =>
    sendToUser(db, userId, payload),
  );
  console.info(`[admin] aviso de «${id.data}» a ${res.notified} personas, por ${admin.user.id}`);
  revalidatePath("/admin/pedidos");
  redirect(`/admin/pedidos?avisados=${res.notified}`);
}

/* ───────────── Comentarios «Ayúdanos a mejorar» ───────────── */

export async function markFeedbackAction(fd: FormData) {
  await requireAdmin(); // se comprueba aquí también: el formulario no es una barrera
  const id = z.uuid().safeParse(field(fd, "id"));
  const view = field(fd, "ver") === "todos" ? "?ver=todos" : "";
  if (id.success) await markFeedbackRead(await getDb(), id.data, field(fd, "read") === "1");
  revalidatePath("/admin/comentarios");
  redirect(`/admin/comentarios${view}`);
}

/* ───────────── Desactivar / reactivar cuentas ───────────── */

export async function setUserDisabledAction(fd: FormData) {
  const admin = await requireAdmin(); // se comprueba aquí también: el formulario no es una barrera
  const id = z.uuid().safeParse(field(fd, "id"));
  const q = field(fd, "q").slice(0, 80);
  const disable = field(fd, "disable") === "1";
  const back = (msg: string) =>
    redirect(`/admin/usuarios?${new URLSearchParams({ ...(q ? { q } : {}), msg })}`);
  if (!id.success) return back("error");
  if (id.data === admin.user.id) return back("self");
  if (disable && field(fd, "confirm") !== "1") return back("confirm-off");
  const ok = await setAccountDisabled(await getDb(), id.data, disable);
  console.info(
    `[admin] cuenta ${id.data} ${disable ? "desactivada" : "reactivada"} por ${admin.user.id}`,
  );
  revalidatePath("/admin/usuarios");
  return back(ok ? (disable ? "off" : "on") : "error");
}
