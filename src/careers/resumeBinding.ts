import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { isEmail } from "./logic";

const extensions = { pdf: "application/pdf", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" };
type Extension = keyof typeof extensions;
const incomingPattern = /^incoming\/([\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12})\.(pdf|doc|docx)$/;
const TTL = 30 * 60_000;

export const normalizeEmail = (email: string) => email.trim().slice(0, 180).toLowerCase();

export function resumeIntent(purpose: unknown, email: unknown, jobSlug?: unknown) {
  if (typeof email !== "string") return null;
  const normalized = normalizeEmail(email);
  if (!isEmail(normalized)) return null;
  if (purpose === "talent") return { purpose, email: normalized, jobSlug: "" } as const;
  if (purpose === "application" && typeof jobSlug === "string" && jobSlug.length > 0 && jobSlug.length <= 200) {
    return { purpose, email: normalized, jobSlug } as const;
  }
  return null;
}
export type ResumeIntent = NonNullable<ReturnType<typeof resumeIntent>>;

export function resumeMime(filename: string) {
  const ext = /\.(pdf|doc|docx)$/i.exec(filename)?.[1].toLowerCase() as Extension | undefined;
  return ext ? extensions[ext] : null;
}

function signature(secret: string, path: string, expires: string, intent: ResumeIntent) {
  return createHmac("sha256", secret).update(JSON.stringify([
    "careers-incoming-v1", path, expires, intent.purpose, intent.email, intent.jobSlug,
  ])).digest("base64url");
}

export function issueResumeBinding(filename: string, intent: ResumeIntent, secret: string, now = Date.now()) {
  if (!resumeMime(filename) || !secret) return null;
  const path = `incoming/${randomUUID()}.${filename.split(".").pop()?.toLowerCase()}`;
  const expires = String(now + TTL);
  return { path, binding: `${expires}.${signature(secret, path, expires, intent)}` };
}

export function verifyResumeBinding(path: string, binding: string, intent: ResumeIntent, secret: string, now = Date.now()) {
  const match = incomingPattern.exec(path);
  const token = /^(\d{13})\.([A-Za-z0-9_-]{43})$/.exec(binding);
  if (!secret || !match || !token) return null;
  const expires = Number(token[1]);
  if (expires <= now || expires > now + TTL) return null;
  const expected = signature(secret, path, token[1], intent);
  if (!timingSafeEqual(Buffer.from(expected), Buffer.from(token[2]))) return null;
  const ext = match[2] as Extension;
  return { id: match[1], ext, mime: extensions[ext] };
}
