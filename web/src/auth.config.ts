import Google from "next-auth/providers/google";
import type { NextAuthConfig } from "next-auth";

/** Parte de la configuración que no toca la base de datos (la usa también el proxy). */
export default {
  providers: [Google],
  // Si el login falla, /api/entrar/error limpia las cookies temporales y vuelve a /registro.
  pages: { signIn: "/registro", error: "/api/entrar/error" },
  session: { strategy: "jwt" },
} satisfies NextAuthConfig;
