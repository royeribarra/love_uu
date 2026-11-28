import Link from "next/link";

const ITEMS = [
  {
    href: "/inicio",
    label: "Inicio",
    icon: <path d="M3 9.5 L10 3.5 L17 9.5 V17 H12.5 V12 H7.5 V17 H3 Z" />,
  },
  {
    href: "/chat",
    label: "Chat",
    icon: (
      <path d="M4 4.5 H16 A1.5 1.5 0 0 1 17.5 6 V12.5 A1.5 1.5 0 0 1 16 14 H9 L5.5 17 V14 H4 A1.5 1.5 0 0 1 2.5 12.5 V6 A1.5 1.5 0 0 1 4 4.5 Z" />
    ),
  },
  {
    href: "/pregunta",
    label: "Pregunta",
    icon: (
      <>
        <circle cx="10" cy="10" r="7.5" />
        <path d="M7.8 8 A2.3 2.3 0 1 1 10.8 10.2 C10.2 10.5 10 11 10 11.8" />
        <path d="M10 14.3 L10 14.4" />
      </>
    ),
  },
  {
    href: "/recuerdos",
    label: "Recuerdos",
    icon: (
      <>
        <rect x="2.5" y="4" width="15" height="12" rx="2.5" />
        <circle cx="7.5" cy="8.5" r="1.5" />
        <path d="M17.5 13 L13 9 L5 16" />
      </>
    ),
  },
  {
    href: "/animo",
    label: "Yo",
    icon: (
      <>
        <circle cx="10" cy="7" r="3.5" />
        <path d="M3.5 17.5 C4.5 13.5 7 12 10 12 C13 12 15.5 13.5 16.5 17.5" />
      </>
    ),
  },
] as const;

export type NavTab = (typeof ITEMS)[number]["href"] | null;

export function BottomNav({ active, style }: { active: NavTab; style?: React.CSSProperties }) {
  return (
    <nav className="nav" style={style} aria-label="Navegación principal">
      {ITEMS.map((it) => (
        <Link
          key={it.href}
          href={it.href}
          className={it.href === active ? "on" : undefined}
          aria-current={it.href === active ? "page" : undefined}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            {it.icon}
          </svg>
          {it.label}
        </Link>
      ))}
    </nav>
  );
}
