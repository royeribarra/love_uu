/** Pruebas de fotos, recuerdos y moderación (sección 3). Uso: npm test */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { eq } from "drizzle-orm";
import * as schema from "../src/db/schema";
import {
  acceptRules,
  createCouple,
  createPet,
  getFlowState,
  joinCouple,
  updateProfile,
  upsertGoogleUser,
} from "../src/lib/couple";
import { anniversaries, monthsLabel, shortDateEs } from "../src/lib/dates";
import { listChat, sendPhotoMessage } from "../src/lib/chat";
import {
  createMemory,
  deleteMemory,
  getMemory,
  listTimeline,
  saveChatPhotoToMemory,
} from "../src/lib/memories";
import { moderateImage } from "../src/lib/moderation";
import {
  FREE_QUOTA_BYTES,
  PLUS_QUOTA_BYTES,
  UPLOADS_PER_10_MIN,
  cleanupOrphanPhotos,
  getPhotoForUser,
  quotaBytes,
  sniffImage,
  storageUsage,
  uploadPhoto,
} from "../src/lib/photos";
import { addStreakDay } from "../src/lib/question";
import { localStorage, type Storage } from "../src/lib/storage";
import { testDb } from "./testdb.mjs";

const db = await testDb();

/** Almacén en memoria para las pruebas. */
function memoryStorage() {
  const files = new Map<string, Uint8Array>();
  const s: Storage & { files: typeof files } = {
    files,
    async put(key, bytes) {
      files.set(key, bytes);
    },
    async get(key) {
      const b = files.get(key);
      return b ? new Response(new Uint8Array(b)).body : null;
    },
    async del(key) {
      files.delete(key);
    },
  };
  return s;
}
const storage = memoryStorage();

/** Un JPEG falso pero con la firma correcta, de `n` bytes. */
const jpeg = (n = 2000, fill = 1) => {
  const b = new Uint8Array(n).fill(fill);
  b.set([0xff, 0xd8, 0xff, 0xe0]);
  return b;
};
type Moderate = Parameters<typeof uploadPhoto>[2]["moderate"];
const ok: Moderate = async () => ({ ok: true });

async function makeCouple(a: string, b: string) {
  const mk = async (n: string) => {
    const id = await upsertGoogleUser(db, { googleId: "g-" + n, email: null, name: n });
    await updateProfile(db, id, { name: n, birthDate: "2003-01-01" });
    return id;
  };
  const x = await mk(a);
  const y = await mk(b);
  const coupleId = await createCouple(db, x, "2025-03-25");
  await acceptRules(db, x, coupleId);
  await joinCouple(db, y, (await getFlowState(db, x))!.couple!.inviteCode);
  await createPet(db, coupleId, "dog", "Pancho");
  return { x, y, coupleId };
}
const used = async (coupleId: string) => (await storageUsage(db, coupleId)).used;
const up = (coupleId: string, uploaderId: string, bytes = jpeg(), moderate: Moderate = ok) =>
  uploadPhoto(db, storage, { coupleId, uploaderId, bytes, moderate });

/* ───────────── Tipo real del archivo ───────────── */
assert.equal(sniffImage(jpeg()), "image/jpeg");
assert.equal(
  sniffImage(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0])),
  "image/png",
);
const webp = new Uint8Array(20);
webp.set(new TextEncoder().encode("RIFF"), 0);
webp.set(new TextEncoder().encode("WEBP"), 8);
assert.equal(sniffImage(webp), "image/webp");
assert.equal(sniffImage(new TextEncoder().encode("<svg onload=alert(1)>")), null, "SVG no");
assert.equal(sniffImage(new TextEncoder().encode("GIF89a....")), null, "GIF no");
assert.equal(sniffImage(new Uint8Array(0)), null);

/* ───────────── Almacén en disco: no se sale de su carpeta ───────────── */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "loveuu-"));
const disk = localStorage(tmp);
const k = "11111111-1111-1111-1111-111111111111/22222222-2222-2222-2222-222222222222";
await disk.put(k, jpeg(500), "image/jpeg");
assert.equal(fs.existsSync(path.join(tmp, k)), true);
const back = await disk.get(k);
assert.equal((await new Response(back).arrayBuffer()).byteLength, 500);
await assert.rejects(() => disk.put("../../etc/passwd", jpeg(), "image/jpeg"), /no válida/);
await assert.rejects(() => disk.get("../x"), /no válida/);
await disk.del(k);
assert.equal(await disk.get(k), null);

/* ───────────── Subir ───────────── */
const { x: luis, y: ana, coupleId } = await makeCouple("Luis", "Ana");
assert.deepEqual(await up(coupleId, luis, jpeg(10)), { ok: false, reason: "size" });
assert.deepEqual(await up(coupleId, luis, jpeg(4 * 1024 * 1024 + 1)), {
  ok: false,
  reason: "size",
});
assert.deepEqual(await up(coupleId, luis, new TextEncoder().encode("a".repeat(500))), {
  ok: false,
  reason: "type",
});
assert.equal(await used(coupleId), 0, "nada cuenta si falla");

const p1 = await up(coupleId, luis, jpeg(3000, 1));
assert.equal(p1.ok, true);
assert.equal(await used(coupleId), 3000);
assert.equal(storage.files.size, 1);

// una foto rechazada no se guarda ni cuenta
const rejected = await up(coupleId, luis, jpeg(5000, 9), async () => ({
  ok: false,
  reason: "rejected",
}));
assert.deepEqual(rejected, { ok: false, reason: "rejected" });
assert.deepEqual(
  await up(coupleId, luis, jpeg(5000, 9), async () => ({ ok: false, reason: "unavailable" })),
  {
    ok: false,
    reason: "unavailable",
  },
);
assert.equal(storage.files.size, 1, "la rechazada no llegó al almacén");
assert.equal(await used(coupleId), 3000);
assert.equal((await db.select().from(schema.photos)).length, 1);

// espacio: gratis 100 MB; Plus 50 GB
assert.equal(await quotaBytes(db, coupleId), FREE_QUOTA_BYTES);
await db
  .update(schema.couples)
  .set({ storageUsedBytes: FREE_QUOTA_BYTES - 1000 })
  .where(eq(schema.couples.id, coupleId));
assert.deepEqual(await up(coupleId, luis, jpeg(2000, 2)), { ok: false, reason: "full" });
assert.equal(storage.files.size, 1);
// dos subidas a la vez cuando solo cabe una
const race = await Promise.all([up(coupleId, luis, jpeg(600, 3)), up(coupleId, ana, jpeg(600, 4))]);
assert.equal(race.filter((r) => r.ok).length, 1, "solo cabe una");
assert.equal(await used(coupleId), FREE_QUOTA_BYTES - 1000 + 600);
// con Plus hay espacio
await db.insert(schema.subscriptions).values({
  coupleId,
  payerUserId: luis,
  tier: "monthly",
  currentPeriodEnd: new Date(Date.now() + 86_400_000),
});
assert.equal(await quotaBytes(db, coupleId), PLUS_QUOTA_BYTES);
assert.equal((await up(coupleId, luis, jpeg(2000, 5))).ok, true);
await db.update(schema.subscriptions).set({ currentPeriodEnd: new Date(Date.now() - 1000) });
assert.equal(await quotaBytes(db, coupleId), FREE_QUOTA_BYTES, "vencido vuelve al plan gratis");
// dejamos el contador como estaba para el resto de pruebas
await db.delete(schema.photos);
storage.files.clear();
await db.update(schema.couples).set({ storageUsedBytes: 0 }).where(eq(schema.couples.id, coupleId));

// límite de fotos por 10 minutos
for (let i = 0; i < UPLOADS_PER_10_MIN; i++)
  assert.equal((await up(coupleId, luis, jpeg(300, 10 + (i % 200)))).ok, true);
assert.deepEqual(await up(coupleId, luis, jpeg(300, 77)), { ok: false, reason: "rate" });
assert.equal((await up(coupleId, ana, jpeg(300, 78))).ok, true, "el límite es por persona");
await db.delete(schema.photos);
storage.files.clear();
await db.update(schema.couples).set({ storageUsedBytes: 0 }).where(eq(schema.couples.id, coupleId));

/* ───────────── Quién puede ver una foto ───────────── */
const a = await up(coupleId, luis, jpeg(1000, 21));
assert.ok(a.ok);
const photoId = a.ok ? a.id : "";
assert.ok(await getPhotoForUser(db, photoId, luis), "quien la subió");
assert.ok(await getPhotoForUser(db, photoId, ana), "su pareja");
const intruso = await upsertGoogleUser(db, { googleId: "g-intruso", email: null, name: "Intruso" });
assert.equal(await getPhotoForUser(db, photoId, intruso), null, "otra persona no");
const otra = await makeCouple("Pepe", "Rosa");
assert.equal(await getPhotoForUser(db, photoId, otra.x), null, "otra pareja no");
await db.update(schema.couples).set({ status: "capsule" }).where(eq(schema.couples.id, coupleId));
assert.equal(await getPhotoForUser(db, photoId, luis), null, "con el espacio cerrado nadie la ve");
await db.update(schema.couples).set({ status: "active" }).where(eq(schema.couples.id, coupleId));

/* ───────────── Recuerdos ───────────── */
const today = "2026-11-28";
const mem = (over: Partial<Parameters<typeof createMemory>[1]> = {}) =>
  createMemory(db, {
    coupleId,
    authorId: luis,
    title: "Ceviche en Chorrillos",
    occurredOn: "2026-11-27",
    photoIds: [photoId],
    today,
    ...over,
  });
assert.deepEqual(await mem({ title: "  " }), { ok: false, reason: "title" });
assert.deepEqual(await mem({ title: "x".repeat(81) }), { ok: false, reason: "title" });
assert.deepEqual(
  await mem({ occurredOn: "2026-11-29" }),
  { ok: false, reason: "date" },
  "no en el futuro",
);
assert.deepEqual(await mem({ occurredOn: "no-es-fecha" }), { ok: false, reason: "date" });
assert.deepEqual(await mem({ photoIds: [] }), { ok: false, reason: "photos" });
assert.deepEqual(
  await mem({
    photoIds: Array(11)
      .fill(photoId)
      .map((_, i) => `00000000-0000-0000-0000-${String(i).padStart(12, "0")}`),
  }),
  { ok: false, reason: "photos" },
);
assert.deepEqual(await mem({ authorId: ana }), { ok: false, reason: "photos" }, "no es su foto");
assert.deepEqual(
  await mem({ coupleId: otra.coupleId, authorId: otra.x }),
  { ok: false, reason: "photos" },
  "foto de otra pareja",
);

const m1 = await mem({ note: "El mejor ceviche" });
assert.ok(m1.ok);
const memId = m1.ok ? m1.id : "";
assert.deepEqual(await mem(), { ok: false, reason: "photos" }, "una foto no va en dos recuerdos");
const got = await getMemory(db, coupleId, memId);
assert.equal(got?.note, "El mejor ceviche");
assert.equal(got?.authorName, "Luis");
assert.equal(await getMemory(db, otra.coupleId, memId), null, "otra pareja no lo ve");

/* ───────────── Hitos y línea de tiempo ───────────── */
const day = (n: number) => `2026-11-${String(n).padStart(2, "0")}`;
for (let n = 1; n <= 7; n++) await addStreakDay(db, coupleId, day(n));
await addStreakDay(db, coupleId, day(7)); // repetir el día no duplica
let tl = await listTimeline(db, { coupleId, userId: luis, startedOn: "2025-03-25", today });
const titles = tl.map((t) => t.title);
assert.ok(titles.includes("Primera racha de 7 días"));
assert.ok(!titles.includes("Pancho subió al nivel 2"), "sin hitos de nivel mientras no se muestren");
assert.equal(titles.filter((t) => t.includes("racha")).length, 1);
assert.ok(!titles.includes("Cumplieron 1 año y 8 meses"), "pasado el año, solo aniversarios");
assert.ok(titles.includes("Cumplieron 1 año"), "aniversario");
assert.deepEqual(
  tl.map((t) => t.day),
  [...tl.map((t) => t.day)].sort().reverse(),
  "del más nuevo al más viejo",
);
const mine = tl.find((t) => t.type === "memory");
assert.ok(mine && mine.type === "memory" && mine.byMe, "marcado como mío");
tl = await listTimeline(db, { coupleId, userId: ana, startedOn: "2025-03-25", today });
assert.equal(
  tl.find((t) => t.type === "memory" && t.id === memId && t.byMe),
  undefined,
  "no es de Ana",
);
assert.deepEqual(
  anniversaries("2026-01-31", "2026-03-31").map((x) => x.date),
  ["2026-02-28", "2026-03-31"],
);
assert.equal(monthsLabel(8), "8 meses");
assert.equal(monthsLabel(12), "1 año");
assert.equal(monthsLabel(15), "1 año y 3 meses");
assert.equal(shortDateEs("2026-10-15"), "15 oct");

/* ───────────── Chat con fotos y guardado en recuerdos ───────────── */
const b = await up(coupleId, ana, jpeg(1200, 31));
assert.ok(b.ok);
const chatPhoto = b.ok ? b.id : "";
assert.equal(
  await sendPhotoMessage(db, { coupleId, senderId: luis, photoId: chatPhoto }),
  null,
  "no es su foto",
);
const msg = await sendPhotoMessage(db, {
  coupleId,
  senderId: ana,
  photoId: chatPhoto,
  caption: "El ceviche de hoy 🥹",
});
assert.ok(msg && msg.kind === "photo");
assert.equal(
  await sendPhotoMessage(db, { coupleId, senderId: ana, photoId: chatPhoto }),
  null,
  "no se manda dos veces",
);
const chat = await listChat(db, { coupleId, userId: luis });
const item = chat.find((c) => c.kind === "photo");
assert.ok(item && item.kind === "photo" && !item.mine && item.caption === "El ceviche de hoy 🥹");

const saved = await saveChatPhotoToMemory(db, { coupleId, userId: luis, messageId: msg!.id });
assert.ok(saved.ok && !saved.already);
const again = await saveChatPhotoToMemory(db, { coupleId, userId: ana, messageId: msg!.id });
assert.ok(again.ok && again.already && again.id === (saved.ok ? saved.id : ""), "idempotente");
assert.deepEqual(
  await saveChatPhotoToMemory(db, { coupleId, userId: luis, messageId: otra.coupleId }),
  { ok: false },
);

/* ───────────── Borrar ───────────── */
const before = await used(coupleId);
assert.equal(
  await deleteMemory(db, storage, { coupleId, userId: ana, id: memId }),
  false,
  "solo quien lo subió",
);
assert.equal(await deleteMemory(db, storage, { coupleId, userId: luis, id: memId }), true);
assert.equal(storage.files.has(`${coupleId}/${photoId}`), false, "se borra del almacén");
assert.equal(await used(coupleId), before - 1000, "libera su espacio");
assert.equal(await getMemory(db, coupleId, memId), null);
// la foto del chat sigue: el mensaje la usa aunque se borre el recuerdo
assert.equal(
  await deleteMemory(db, storage, { coupleId, userId: luis, id: saved.ok ? saved.id : "" }),
  true,
);
assert.equal(storage.files.has(`${coupleId}/${chatPhoto}`), true, "el chat la conserva");
const hitoId = tl.find((t) => t.type === "milestone" && !t.id.startsWith("mes-"))!.id;
assert.equal(
  await deleteMemory(db, storage, { coupleId, userId: luis, id: hitoId }),
  false,
  "los hitos no se borran",
);

/* ───────────── Fotos huérfanas ───────────── */
const orphan = await up(coupleId, luis, jpeg(900, 41));
assert.ok(orphan.ok);
const orphanId = orphan.ok ? orphan.id : "";
const spaceBefore = await used(coupleId);
assert.equal(
  await cleanupOrphanPhotos(db, storage, new Date(Date.now() - 3_600_000)),
  0,
  "recién subida: no",
);
assert.equal(
  await cleanupOrphanPhotos(db, storage, new Date(Date.now() + 1000)),
  1,
  "vieja y sin uso: sí",
);
assert.equal(storage.files.has(`${coupleId}/${orphanId}`), false);
assert.equal(await used(coupleId), spaceBefore - 900);
assert.equal(storage.files.has(`${coupleId}/${chatPhoto}`), true, "la usada por un mensaje queda");

/* ───────────── Moderación (servicio simulado) ───────────── */
const env = process.env.OPENAI_API_KEY;
delete process.env.OPENAI_API_KEY;
assert.deepEqual(
  await moderateImage(jpeg(), "image/jpeg"),
  { ok: true, reviewed: false },
  "sin clave no revisa",
);
process.env.OPENAI_API_KEY = "sk-test";
let sent:
  | {
      url: string;
      body: { model: string; input: { type: string; image_url: { url: string } }[] };
      auth: string;
    }
  | undefined;
const fakeFetch = (categories: Record<string, boolean>, status = 200) =>
  (async (url: string | URL | Request, init?: RequestInit) => {
    sent = {
      url: String(url),
      body: JSON.parse(String(init?.body)),
      auth: String((init?.headers as Record<string, string>).Authorization),
    };
    return new Response(JSON.stringify({ results: [{ flagged: true, categories }] }), { status });
  }) as typeof fetch;
assert.deepEqual(await moderateImage(jpeg(), "image/jpeg", fakeFetch({ sexual: true })), {
  ok: false,
  reason: "rejected",
});
assert.equal(sent?.url, "https://api.openai.com/v1/moderations");
assert.equal(sent?.auth, "Bearer sk-test");
assert.equal(sent?.body.model, "omni-moderation-latest");
assert.match(sent!.body.input[0].image_url.url, /^data:image\/jpeg;base64,/);
assert.deepEqual(await moderateImage(jpeg(), "image/jpeg", fakeFetch({ "sexual/minors": true })), {
  ok: false,
  reason: "rejected",
});
assert.deepEqual(
  await moderateImage(jpeg(), "image/jpeg", fakeFetch({ violence: true, sexual: false })),
  { ok: true, reviewed: true },
  "violencia sola no se rechaza",
);
assert.deepEqual(await moderateImage(jpeg(), "image/jpeg", fakeFetch({}, 500)), {
  ok: false,
  reason: "unavailable",
});
assert.deepEqual(
  await moderateImage(jpeg(), "image/jpeg", (async () => {
    throw new Error("sin red");
  }) as typeof fetch),
  { ok: false, reason: "unavailable" },
  "si el servicio falla, no se aprueba",
);
assert.deepEqual(
  await moderateImage(
    jpeg(),
    "image/jpeg",
    (async () => new Response("{}", { status: 200 })) as typeof fetch,
  ),
  { ok: false, reason: "unavailable" },
  "respuesta rara: no se aprueba",
);
if (env) process.env.OPENAI_API_KEY = env;
else delete process.env.OPENAI_API_KEY;

/* ───────────── Foto de perfil ───────────── */
{
  const {
    AVATAR_COOLDOWN_MS,
    MAX_AVATAR_BYTES,
    avatarVersion,
    getAvatarForViewer,
    removeAvatar,
    uploadAvatar,
  } = await import("../src/lib/avatar");
  const { deleteAccount } = await import("../src/lib/account");
  const { buildUserExport } = await import("../src/lib/export");
  const c = await makeCouple("Ivo", "Tess");
  const extra = await upsertGoogleUser(db, {
    googleId: "g-extra-avatar",
    email: null,
    name: "Extra",
  });
  let t = new Date("2026-12-10T12:00:00Z");
  const later = () => (t = new Date(t.getTime() + AVATAR_COOLDOWN_MS + 1));
  const upA = (userId: string, bytes = jpeg(3000), moderate: Moderate = ok) =>
    uploadAvatar(db, storage, { userId, bytes, moderate, now: later() });
  const keyOf = async (id: string) =>
    (await db.select().from(schema.users).where(eq(schema.users.id, id)))[0];

  // Validaciones
  assert.deepEqual(await upA(c.x, jpeg(50)), { ok: false, reason: "size" });
  assert.deepEqual(await upA(c.x, jpeg(MAX_AVATAR_BYTES + 1)), { ok: false, reason: "size" });
  assert.deepEqual(
    await upA(c.x, new Uint8Array(3000).fill(7)),
    { ok: false, reason: "type" },
    "no es imagen",
  );
  const before = storage.files.size;
  assert.deepEqual(await upA(c.x, jpeg(3000), async () => ({ ok: false, reason: "rejected" })), {
    ok: false,
    reason: "rejected",
  });
  assert.equal(storage.files.size, before, "una foto rechazada no se guarda");

  // Subir: la ven la persona y su pareja; nadie más
  const r1 = await upA(c.x);
  assert.equal(r1.ok, true);
  const u1 = await keyOf(c.x);
  assert.ok(u1.avatarKey?.startsWith(c.x + "/"), "clave <userId>/<id>");
  assert.equal(avatarVersion(u1), r1.ok ? r1.version : "");
  assert.ok(await getAvatarForViewer(db, c.x, c.x), "la propia");
  assert.ok(await getAvatarForViewer(db, c.y, c.x), "la pareja");
  assert.equal(await getAvatarForViewer(db, extra, c.x), null, "otra persona no");
  assert.equal(await getAvatarForViewer(db, otra.x, c.x), null, "alguien de otra pareja no");
  // Cambiarla muy seguido: espera
  assert.deepEqual(
    await uploadAvatar(db, storage, {
      userId: c.x,
      bytes: jpeg(3000),
      moderate: ok,
      now: new Date(t.getTime() + 1000),
    }),
    { ok: false, reason: "rate" },
  );
  // Reemplazarla borra la anterior del almacenamiento
  await upA(c.x, jpeg(4000, 2));
  const u2 = await keyOf(c.x);
  assert.notEqual(u2.avatarKey, u1.avatarKey);
  assert.equal(storage.files.has(u1.avatarKey!), false, "la anterior se borró");
  assert.equal(storage.files.has(u2.avatarKey!), true);

  // Al cerrar el espacio, la pareja deja de verla
  await db
    .update(schema.couples)
    .set({ status: "capsule" })
    .where(eq(schema.couples.id, c.coupleId));
  assert.equal(await getAvatarForViewer(db, c.y, c.x), null);
  assert.ok(await getAvatarForViewer(db, c.x, c.x), "la persona sí");

  // Quitarla
  await upA(c.y);
  const ky = (await keyOf(c.y)).avatarKey!;
  await removeAvatar(db, storage, c.y);
  assert.equal((await keyOf(c.y)).avatarKey, null);
  assert.equal(storage.files.has(ky), false);
  assert.equal(await getAvatarForViewer(db, c.y, c.y), null);

  // Descargar mis datos (solo la fecha) y borrar cuenta (borra el archivo)
  const exp = (await buildUserExport(db, c.x)) as { cuenta: { fotoDePerfil: unknown } };
  assert.ok(exp.cuenta.fotoDePerfil, "la exportación dice que tiene foto");
  await deleteAccount(db, storage, { userId: c.x, confirm: "BORRAR" });
  assert.equal((await keyOf(c.x)).avatarKey, null);
  assert.equal(storage.files.has(u2.avatarKey!), false, "Borrar mi cuenta borra el archivo");
  console.log("OK: foto de perfil");
}

fs.rmSync(tmp, { recursive: true, force: true });
console.log("OK: fotos, recuerdos y moderación");
