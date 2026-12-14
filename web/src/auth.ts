import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { getDb } from "@/db";
import { fakeAuthEnabled } from "@/lib/flags";
import { upsertGoogleUser } from "@/lib/couple";
import { isDisabledGoogleId, isDisabledUser } from "@/lib/account-status";
import authConfig from "./auth.config";

const fakeProvider = Credentials({
  id: "fake",
  name: "Modo de prueba",
  credentials: { name: {} },
  async authorize(credentials) {
    const name = String(credentials?.name ?? "")
      .trim()
      .slice(0, 40);
    if (!fakeAuthEnabled || !name) return null;
    const slug =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "usuario";
    const id = await upsertGoogleUser(await getDb(), {
      googleId: `fake:${name.toLowerCase()}`,
      email: `${slug}@fake.local`, // para probar el panel de admin con ADMIN_EMAILS
      name,
    });
    return { id, name };
  },
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: fakeAuthEnabled ? [...authConfig.providers, fakeProvider] : authConfig.providers,
  callbacks: {
    async signIn({ account, profile, user }) {
      const off = "/registro?entrar=1&cuenta=desactivada"; // cuenta desactivada por el equipo
      if (account?.provider === "fake") {
        if (!fakeAuthEnabled) return false;
        return user?.id && (await isDisabledUser(await getDb(), user.id)) ? off : true;
      }
      // Google: solo cuentas con correo verificado.
      if (account?.provider !== "google" || profile?.email_verified !== true) return false;
      return profile.sub && (await isDisabledGoogleId(await getDb(), profile.sub)) ? off : true;
    },
    async jwt({ token, account, profile, user }) {
      // Solo en el inicio de sesión: enlazamos la cuenta con nuestro usuario.
      if (account?.provider === "fake" && user?.id) {
        token.uid = user.id;
      } else if (account && profile?.sub) {
        token.uid = await upsertGoogleUser(await getDb(), {
          googleId: profile.sub,
          email: profile.email ?? null,
          name: profile.name ?? profile.email ?? "Sin nombre",
        });
      }
      return token;
    },
    session({ session, token }) {
      if (token.uid) session.user.id = token.uid as string;
      return session;
    },
  },
});
