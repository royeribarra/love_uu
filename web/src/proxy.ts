import { NextResponse, type NextRequest } from "next/server";

/**
 * Manda a /registro a quien no tiene sesión. Solo mira si existe la cookie de sesión: NO usa el
 * middleware de Auth.js, porque ese vuelve a escribir la cookie en cada respuesta y, si una
 * petición en curso (por ejemplo, la precarga de un enlace) termina después de «Cerrar sesión»,
 * revive la sesión. La comprobación de verdad la hace cada página en el servidor (requireState…),
 * así que una cookie vencida o falsa no da acceso a nada: solo llega hasta /registro.
 * La sesión se renueva cuando la app consulta /api/auth/session (SessionWatch).
 */
const PUBLIC = [/^\/$/, /^\/registro$/, /^\/unirse\/[^/]+$/, /^\/terminos$/, /^\/privacidad$/];
const SESSION_COOKIES = ["__Secure-authjs.session-token", "authjs.session-token"];

function hasSessionCookie(req: NextRequest): boolean {
  // Auth.js parte la cookie en trozos (.0, .1…) si es muy larga.
  return SESSION_COOKIES.some((n) => req.cookies.has(n) || req.cookies.has(`${n}.0`));
}

export default function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (hasSessionCookie(req) || PUBLIC.some((re) => re.test(pathname))) return;
  const url = new URL("/registro", req.nextUrl);
  url.searchParams.set("callbackUrl", pathname + search);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:webp|png|svg|ico|json|js|webmanifest|txt|xml)$).*)",
  ],
};
