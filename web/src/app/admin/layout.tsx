import type { Metadata } from "next";
import { requireAdmin } from "@/lib/session";

export const dynamic = "force-dynamic"; // depende de la sesión: no se genera al compilar
export const metadata: Metadata = { title: "Administración · Love uu", robots: { index: false } };

/**
 * Todo lo que cuelga de /admin es solo para ADMIN_EMAILS; para el resto responde 404.
 * OJO: cada página y cada acción debe volver a llamar a requireAdmin() antes de leer datos,
 * porque Next renderiza el layout y la página al mismo tiempo.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return children;
}
