import { and, eq, isNotNull, isNull } from "drizzle-orm";
import type { Db } from "@/db/types";
import { pushSubscriptions, users } from "@/db/schema";

/**
 * Desactivar una cuenta (desde /admin/usuarios): la persona no puede entrar ni usar la app, pero
 * no se borra nada y se puede reactivar. Su espacio y su pareja quedan como estaban. Se borran
 * sus avisos al celular para que no le lleguen recordatorios; al volver, los activa de nuevo.
 */
export async function setAccountDisabled(
  db: Db,
  userId: string,
  disabled: boolean,
): Promise<boolean> {
  const res = await db
    .update(users)
    .set({ disabledAt: disabled ? new Date() : null })
    .where(
      and(
        eq(users.id, userId),
        isNull(users.deletedAt),
        disabled ? isNull(users.disabledAt) : isNotNull(users.disabledAt),
      ),
    )
    .returning({ id: users.id });
  if (res.length && disabled) {
    await db.delete(pushSubscriptions).where(eq(pushSubscriptions.userId, userId));
  }
  return res.length > 0;
}

export async function isDisabledUser(db: Db, userId: string): Promise<boolean> {
  const [u] = await db
    .select({ at: users.disabledAt })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return !!u?.at;
}

/** Para el inicio de sesión con Google: la cuenta ya existe y está desactivada. */
export async function isDisabledGoogleId(db: Db, googleId: string): Promise<boolean> {
  const [u] = await db
    .select({ at: users.disabledAt })
    .from(users)
    .where(eq(users.googleId, googleId))
    .limit(1);
  return !!u?.at;
}
