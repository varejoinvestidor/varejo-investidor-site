import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createPublisherServiceClient } from "../../../../src/publisher/supabase/service";
import { storeWebhookEvent } from "../../../../src/partnership/lastlink/sync";

const calls = new Map<string, { count: number; reset: number }>();

function sameSecret(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

function presentedToken(request: Request, payload: Record<string, unknown>) {
  const header =
    request.headers.get("x-lastlink-token") ||
    request.headers.get("x-webhook-token") ||
    request.headers.get("x-partnership-webhook-secret") ||
    "";
  const bearer = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  const bodyToken = typeof payload.Token === "string" ? payload.Token : typeof payload.token === "string" ? payload.token : "";
  delete payload.Token;
  delete payload.token;
  delete payload.access_token;
  return header || bearer || bodyToken;
}

function limited(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const current = calls.get(ip);
  if (!current || current.reset < now) {
    calls.set(ip, { count: 1, reset: now + 60_000 });
    return false;
  }
  current.count += 1;
  return current.count > 60;
}

export async function POST(request: Request) {
  if (limited(request)) return NextResponse.json({ ok: false, error: "Muitas requisições." }, { status: 429 });
  const secret = process.env.LASTLINK_WEBHOOK_SECRET?.trim() ?? "";
  if (!secret) return NextResponse.json({ ok: false, error: "Webhook Lastlink ainda não configurado." }, { status: 503 });
  const length = Number(request.headers.get("content-length") || 0);
  if (length > 1_000_000) return NextResponse.json({ ok: false, error: "Payload acima do limite." }, { status: 413 });

  const payload = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!payload) return NextResponse.json({ ok: false, error: "JSON inválido." }, { status: 400 });
  const token = presentedToken(request, payload);
  if (!token || !sameSecret(token, secret)) return NextResponse.json({ ok: false, error: "Não autorizado." }, { status: 401 });

  const db = createPublisherServiceClient();
  if (!db) return NextResponse.json({ ok: false, error: "Banco indisponível." }, { status: 503 });
  const stored = await storeWebhookEvent(db, payload);
  if (!stored.ok) return NextResponse.json({ ok: false, error: stored.error }, { status: stored.status });
  return NextResponse.json({ ok: true, duplicate: stored.duplicate });
}
