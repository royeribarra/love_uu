"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { approvePayment, rejectPayment } from "@/lib/payments";
import { sendToPartner, sendToUser } from "@/lib/push";
import { requireAdmin } from "@/lib/session";
import { PRODUCTS, REJECT_REASONS } from "@/lib/shop";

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
