import Link from "next/link";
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
  return (
    <>
      <nav
        aria-label="Administración"
        style={{
          display: "flex",
          gap: "16px",
          padding: "20px 20px 8px",
          background: "#F5EEEA",
          fontFamily: "var(--font-nunito), sans-serif",
          fontWeight: 800,
          fontSize: "14px",
        }}
      >
        <Link href="/admin/pagos">Pagos</Link>
        <Link href="/admin/usuarios">Usuarios</Link>
        <Link href="/admin/pedidos">Pedidos</Link>
        <Link href="/admin/comentarios">Comentarios</Link>
      </nav>
      {children}
    </>
  );
}
