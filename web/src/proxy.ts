import { NextResponse } from "next/server";
import NextAuth from "next-auth";
import authConfig from "./auth.config";

const { auth } = NextAuth(authConfig);

const PUBLIC = [/^\/$/, /^\/registro$/, /^\/unirse\/[^/]+$/, /^\/terminos$/, /^\/privacidad$/];

export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  if (req.auth || PUBLIC.some((re) => re.test(pathname))) return;
  const url = new URL("/registro", req.nextUrl);
  url.searchParams.set("callbackUrl", pathname + search);
  return NextResponse.redirect(url);
});

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:webp|png|svg|ico|json|js|webmanifest|txt|xml)$).*)",
  ],
};
