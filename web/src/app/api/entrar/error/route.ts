import { NextResponse } from "next/server";

/**
 * Página de error del inicio de sesión (Auth.js `pages.error`). En vez de la pantalla genérica
 * «Server error», borra las cookies temporales del login (PKCE, state, nonce, callback) y
 * vuelve a /registro con un mensaje. Así, si quedó una cookie vieja (por ejemplo, de un
 * despliegue con otro AUTH_SECRET), el siguiente intento empieza limpio. No toca la sesión.
 */
const TEMP = ["pkce.code_verifier", "state", "nonce", "callback-url"];
const KNOWN = new Set(["Configuration", "AccessDenied", "Verification"]);

export function GET(req: Request) {
  const url = new URL(req.url);
  const raw = url.searchParams.get("error") ?? "";
  const error = KNOWN.has(raw) ? raw : "Configuration";
  const res = NextResponse.redirect(new URL(`/registro?entrar=1&error=${error}`, url));
  const gone = { path: "/", maxAge: 0, httpOnly: true, sameSite: "lax" as const };
  for (const name of TEMP) {
    // Las cookies «__Secure-» solo se pueden borrar con Secure (si no, el navegador lo ignora).
    res.cookies.set(`__Secure-authjs.${name}`, "", { ...gone, secure: true });
    res.cookies.set(`authjs.${name}`, "", gone);
  }
  return res;
}
