import Link from "next/link";

const TABS = [
  { href: "/modo-yo", label: "Hoy" },
  { href: "/fases", label: "Fases" },
  { href: "/coach", label: "Coach" },
  { href: "/diario", label: "Diario" },
] as const;

export type ModoYoTab = (typeof TABS)[number]["href"];

/** Barra de Modo yo (paleta fría, distinta a la de pareja). */
export function ModoYoNav({ active }: { active: ModoYoTab }) {
  return (
    <nav className="mnav" aria-label="Modo yo" style={{ marginTop: "auto" }}>
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          className={t.href === active ? "on" : undefined}
          aria-current={t.href === active ? "page" : undefined}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
