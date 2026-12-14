import { and, desc, eq, ilike, isNull, ne, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { Db } from "@/db/types";
import { coupleMembers, couples, users } from "@/db/schema";

export type AdminUserRow = {
  id: string;
  name: string;
  email: string | null;
  createdAt: Date;
  /** Estado del espacio actual: sin espacio, esperando pareja, activo o en cápsula. */
  space: "none" | "pending" | "active" | "capsule" | "archived" | "deleted";
  partnerName: string | null;
  /** Desactivada por el equipo (null = activa). */
  disabledAt: Date | null;
};

/** Cuentas no borradas, de la más nueva a la más vieja. `q` busca en nombre o correo. */
export async function listUsersForAdmin(
  db: Db,
  opts: { q?: string; limit?: number } = {},
): Promise<AdminUserRow[]> {
  const q = (opts.q ?? "").trim().slice(0, 80);
  // Los comodines de LIKE que escriba quien busca se tratan como texto.
  const like = `%${q.replace(/[\\%_]/g, (c) => "\\" + c)}%`;
  const mine = alias(coupleMembers, "mine");
  const other = alias(coupleMembers, "other");
  const partner = alias(users, "partner");
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      createdAt: users.createdAt,
      disabledAt: users.disabledAt,
      status: couples.status,
      partnerName: partner.name,
    })
    .from(users)
    .leftJoin(mine, and(eq(mine.userId, users.id), isNull(mine.leftAt)))
    .leftJoin(couples, eq(couples.id, mine.coupleId))
    .leftJoin(
      other,
      and(eq(other.coupleId, mine.coupleId), ne(other.userId, users.id), isNull(other.leftAt)),
    )
    .leftJoin(partner, eq(partner.id, other.userId))
    .where(
      and(
        isNull(users.deletedAt),
        q ? or(ilike(users.name, like), ilike(sql`coalesce(${users.email}, '')`, like)) : undefined,
      ),
    )
    .orderBy(desc(users.createdAt))
    .limit(Math.min(opts.limit ?? 100, 200));
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    email: r.email,
    createdAt: r.createdAt,
    space: (r.status ?? "none") as AdminUserRow["space"],
    partnerName: r.partnerName,
    disabledAt: r.disabledAt,
  }));
}
