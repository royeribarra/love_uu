import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

/**
 * Cifrado de datos de salud (registro de ciclo). AES-256-GCM con un IV nuevo por cada dato y el
 * id de la persona como dato asociado: un dato cifrado no se puede copiar a otra persona ni
 * alterar sin que falle la lectura.
 *
 * La clave vive en CYCLE_ENCRYPTION_KEY (32 bytes en base64). Es cifrado en el servidor, no de
 * extremo a extremo: quien administre el servidor y tenga la clave podría descifrar.
 * Genera una clave con: openssl rand -base64 32
 */

const VERSION = "v1";

function key(): Buffer | null {
  const raw = process.env.CYCLE_ENCRYPTION_KEY;
  if (!raw) return null;
  const k = Buffer.from(raw, "base64");
  if (k.length !== 32) throw new Error("CYCLE_ENCRYPTION_KEY debe ser de 32 bytes en base64");
  return k;
}

/** Sin clave configurada, el registro de ciclo se apaga: nunca se guarda nada sin cifrar. */
export const cryptoEnabled = () => {
  try {
    return key() !== null;
  } catch (e) {
    // Una clave mal copiada no debe tumbar Yo ni Ajustes: se apaga el ciclo y queda en el log.
    console.error("[ciclo] registro apagado:", (e as Error).message);
    return false;
  }
};

const b64 = (b: Buffer) => b.toString("base64url");

export function encryptJson(value: unknown, aad: string): string {
  const k = key();
  if (!k) throw new Error("Falta CYCLE_ENCRYPTION_KEY");
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", k, iv);
  cipher.setAAD(Buffer.from(aad));
  const data = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
  return [VERSION, b64(iv), b64(data), b64(cipher.getAuthTag())].join(".");
}

export function decryptJson<T>(token: string, aad: string): T {
  const k = key();
  if (!k) throw new Error("Falta CYCLE_ENCRYPTION_KEY");
  const [version, iv, data, tag] = token.split(".");
  if (version !== VERSION || !iv || !data || !tag)
    throw new Error("Formato de dato cifrado no válido");
  const decipher = createDecipheriv("aes-256-gcm", k, Buffer.from(iv, "base64url"));
  decipher.setAAD(Buffer.from(aad));
  decipher.setAuthTag(Buffer.from(tag, "base64url"));
  const plain = Buffer.concat([decipher.update(Buffer.from(data, "base64url")), decipher.final()]);
  return JSON.parse(plain.toString("utf8")) as T;
}
