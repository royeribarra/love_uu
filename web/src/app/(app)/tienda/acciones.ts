"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { createPayment } from "@/lib/payments";
import { sendToAdmins } from "@/lib/push";
import { requireReady } from "@/lib/session";
import { PRODUCT_IDS, PRODUCTS, soles } from "@/lib/shop";

const field = (fd: FormData, name: string) => String(fd.get(name) ?? "");

/** La persona avisa que ya hizo el Yape. El pago queda pendiente hasta que lo revises. */
export async function submitPaymentAction(fd: FormData) {
  const state = await requireReady();
  const product = z.enum(PRODUCT_IDS).safeParse(field(fd, "product"));
  if (!product.success || state.couple?.status !== "active") redirect("/tienda");

  const db = await getDb();
  const res = await createPayment(db, {
    coupleId: state.couple.id,
    userId: state.user.id,
    product: product.data,
    operationCode: field(fd, "code"),
    yapeName: field(fd, "name"),
  });
  if (!res.ok) redirect(`/tienda/pagar?producto=${product.data}&error=${res.reason}`);

  const who = state.user.name.trim().split(/\s+/)[0];
  after(() =>
    sendToAdmins(db, {
      title: "Pago por revisar",
      body: `${who} · ${PRODUCTS[product.data].label} · ${soles(PRODUCTS[product.data].cents)}`,
      url: "/admin/pagos",
      tag: "pago",
    }),
  );
  redirect("/suscripcion-lista");
}
