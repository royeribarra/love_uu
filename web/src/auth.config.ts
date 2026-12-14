import Google from "next-auth/providers/google";
import type { NextAuthConfig } from "next-auth";

/** Parte de la configuración que no toca la base de datos (la usa también el proxy). */
export default {
  providers: [
    // Siempre muestra el selector de cuentas de Google (si no, entra solo con la última usada).
    Google({ authorization: { params: { prompt: "select_account" } } }),
  ],
  // Si el login falla, /api/entrar/error limpia las cookies temporales y vuelve a /registro.
  pages: { signIn: "/registro", error: "/api/entrar/error" },
  session: { strategy: "jwt" },
} satisfies NextAuthConfig;
