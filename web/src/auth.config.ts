import Google from "next-auth/providers/google";
import type { NextAuthConfig } from "next-auth";

/** Parte de la configuración que no toca la base de datos (la usa también el proxy). */
export default {
  providers: [Google],
  pages: { signIn: "/registro" },
  session: { strategy: "jwt" },
} satisfies NextAuthConfig;
