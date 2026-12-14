import "server-only";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { del as blobDel, get as blobGet, put as blobPut } from "@vercel/blob";
import fs from "node:fs/promises";
import path from "node:path";

/** Dónde viven los archivos de las fotos. Siempre privado: se sirven por una ruta con sesión. */
export interface Storage {
  put(key: string, bytes: Uint8Array, contentType: string): Promise<void>;
  get(key: string): Promise<ReadableStream<Uint8Array> | null>;
  del(key: string): Promise<void>;
}

const KEY = /^[0-9a-f-]{36}\/[0-9a-f-]{36}$/; // "<coupleId>/<photoId>", nunca viene del usuario

/** Disco local, para desarrollo sin cuentas. */
export function localStorage(root: string): Storage {
  const file = (key: string) => {
    if (!KEY.test(key)) throw new Error("Clave de archivo no válida");
    const full = path.resolve(root, key);
    if (!full.startsWith(path.resolve(root) + path.sep)) throw new Error("Ruta fuera del almacén");
    return full;
  };
  return {
    async put(key, bytes) {
      const f = file(key);
      await fs.mkdir(path.dirname(f), { recursive: true });
      await fs.writeFile(f, bytes);
    },
    async get(key) {
      const f = file(key); // una clave inválida es un error de programación: no se disimula
      try {
        const bytes = await fs.readFile(f);
        return new Response(new Uint8Array(bytes)).body;
      } catch {
        return null;
      }
    },
    async del(key) {
      await fs.rm(file(key), { force: true });
    },
  };
}

/** Vercel Blob en modo privado. */
export function vercelBlobStorage(): Storage {
  return {
    async put(key, bytes, contentType) {
      await blobPut(key, Buffer.from(bytes), {
        access: "private",
        contentType,
        addRandomSuffix: false,
        allowOverwrite: true,
      });
    },
    async get(key) {
      const res = await blobGet(key, { access: "private" });
      return res?.statusCode === 200 ? res.stream : null;
    },
    async del(key) {
      await blobDel(key);
    },
  };
}

/** S3 privado (AWS). Las credenciales vienen del rol de la app (Amplify/EC2), nunca del código. */
export function s3Storage(bucket: string, region: string): Storage {
  const client = new S3Client({ region });
  return {
    async put(key, bytes, contentType) {
      await client.send(
        new PutObjectCommand({ Bucket: bucket, Key: key, Body: bytes, ContentType: contentType }),
      );
    },
    async get(key) {
      try {
        const res = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
        return res.Body ? res.Body.transformToWebStream() : null;
      } catch (e) {
        if ((e as { name?: string }).name === "NoSuchKey") return null;
        throw e;
      }
    },
    async del(key) {
      await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    },
  };
}
export const usesBlob = () =>
  Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

let cached: Storage | undefined;
export function getStorage(): Storage {
  if (cached) return cached;
  // En Amplify, la integración de S3 define BUCKET_NAME y BUCKET_REGION y da los permisos.
  const bucket = process.env.S3_BUCKET || process.env.BUCKET_NAME;
  if (bucket) {
    cached = s3Storage(bucket, process.env.S3_REGION || process.env.BUCKET_REGION || "us-east-1");
  } else if (usesBlob()) cached = vercelBlobStorage();
  else if (process.env.NODE_ENV !== "production") {
    cached = localStorage(path.join(process.cwd(), ".data", "uploads"));
  } else {
    throw new Error("Falta el almacenamiento de fotos: define S3_BUCKET (AWS) o conecta un Blob store privado (Vercel).");
  }
  return cached;
}
