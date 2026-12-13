import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getDb } from "@/db";
import { getFlowState } from "@/lib/couple";
import { Landing } from "@/components/Landing";

export const metadata: Metadata = {
  title: "Love uu · La app para parejas, hecha en Perú",
  description:
    "Una pregunta al día, una mascota que cuidan entre los dos y todos sus recuerdos en un solo lugar.",
};

/** Quien ya inició sesión sigue a la app; los demás ven la landing de venta. */
export default async function Home() {
  const session = await auth();
  if (session?.user?.id && (await getFlowState(await getDb(), session.user.id)))
    redirect("/continuar");
  return <Landing />;
}
