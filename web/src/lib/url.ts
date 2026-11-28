import { headers } from "next/headers";

/** URL pública de la app (para armar el enlace de invitación). */
export async function appUrl(): Promise<string> {
  const fixed = process.env.APP_URL;
  if (fixed) return fixed.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
