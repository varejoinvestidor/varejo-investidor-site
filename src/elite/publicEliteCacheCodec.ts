import { gunzipSync, gzipSync } from "node:zlib";

export function packPublicEliteCache<T>(value: T): string {
  // Leave enough room for the cache envelope, and reject a partial/oversized replacement.
  const packed = gzipSync(JSON.stringify(value), { level: 4 }).toString("base64");
  if (packed.length > 900_000) throw new Error("Elite public snapshot exceeds cache size");
  return packed;
}

export function unpackPublicEliteCache<T>(value: string): T {
  return JSON.parse(gunzipSync(Buffer.from(value, "base64"), { maxOutputLength: 16_000_000 }).toString("utf8")) as T;
}
