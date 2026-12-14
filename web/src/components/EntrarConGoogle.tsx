import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { signInWithGoogle } from "@/app/actions";
import { googleAuthEnabled } from "@/lib/flags";

/**
 * «Iniciar sesión» que va directo a Google (con el selector de cuentas), sin pasar por /registro.
 * Sin credenciales de Google (desarrollo, modo de prueba) lleva a /registro?entrar=1.
 */
export function EntrarConGoogle({
  style,
  children,
}: {
  style: CSSProperties;
  children: ReactNode;
}) {
  if (!googleAuthEnabled) {
    return (
      <Link href="/registro?entrar=1" style={style}>
        {children}
      </Link>
    );
  }
  return (
    <form action={signInWithGoogle} style={{ display: "contents" }}>
      <input type="hidden" name="callbackUrl" value="/continuar" />
      <button
        type="submit"
        style={{
          border: "none",
          background: "transparent",
          font: "inherit",
          cursor: "pointer",
          ...style,
        }}
      >
        {children}
      </button>
    </form>
  );
}
