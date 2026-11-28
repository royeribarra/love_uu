import type { CSSProperties } from "react";

/** Convierte un string CSS ("color: red; width: 10px") en un objeto de estilo de React. */
export function css(input: string | undefined | null): CSSProperties {
  const out: Record<string, string> = {};
  for (const decl of (input ?? "").split(";")) {
    const i = decl.indexOf(":");
    if (i < 0) continue;
    const key = decl.slice(0, i).trim();
    const value = decl.slice(i + 1).trim();
    if (!key) continue;
    out[key.startsWith("--") ? key : key.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())] =
      value;
  }
  return out as CSSProperties;
}
