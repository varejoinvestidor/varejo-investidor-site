const TOKEN_URL = "https://api.lastlink.com/oauth/token";
const CHARGES_URL = "https://api.lastlink.com/v1/charges";

type TokenCache = { value: string; expiresAt: number };
let tokenCache: TokenCache | null = null;
let lastCall = 0;

export class LastlinkError extends Error {
  status: number;
  constructor(message: string, status = 502) {
    super(message);
    this.status = status;
  }
}

function credentials() {
  const clientId = process.env.LASTLINK_CLIENT_ID?.trim() ?? "";
  const clientSecret = process.env.LASTLINK_CLIENT_SECRET?.trim() ?? "";
  return { clientId, clientSecret, configured: Boolean(clientId && clientSecret) };
}

export function lastlinkConfigured() {
  return credentials().configured;
}

export function productionSyncEnabled() {
  return process.env.LASTLINK_SYNC_ENABLED === "true";
}

function safeOauthError(body: string) {
  try {
    const parsed = JSON.parse(body) as { error?: string; error_description?: string };
    const description = [parsed.error, parsed.error_description].filter(Boolean).join(": ");
    return description.slice(0, 240) || "Falha de autenticação Lastlink.";
  } catch {
    return "Falha de autenticação Lastlink.";
  }
}

async function pace() {
  const wait = 200 - (Date.now() - lastCall);
  if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
  lastCall = Date.now();
}

export async function getLastlinkToken() {
  const { clientId, clientSecret, configured } = credentials();
  if (!configured) throw new LastlinkError("LASTLINK_CLIENT_ID e LASTLINK_CLIENT_SECRET não estão configurados no servidor.", 503);
  if (tokenCache && tokenCache.expiresAt > Date.now() + 60_000) return tokenCache.value;

  await pace();
  let response: Response;
  try {
    response = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: clientId,
        client_secret: clientSecret,
        scope: "sales:read",
      }),
      signal: AbortSignal.timeout(20_000),
      cache: "no-store",
    });
  } catch {
    throw new LastlinkError("Autenticação Lastlink indisponível.", 503);
  }
  const body = await response.text();
  if (!response.ok) throw new LastlinkError(safeOauthError(body), response.status);
  let parsed: { access_token?: string; expires_in?: number; token_type?: string };
  try {
    parsed = JSON.parse(body) as { access_token?: string; expires_in?: number; token_type?: string };
  } catch {
    throw new LastlinkError("Resposta de autenticação inválida.", 502);
  }
  if (!parsed.access_token) throw new LastlinkError("A autenticação não devolveu access_token.", 502);
  const expiresIn = typeof parsed.expires_in === "number" && parsed.expires_in > 0 ? parsed.expires_in : 300;
  tokenCache = { value: parsed.access_token, expiresAt: Date.now() + expiresIn * 1000 };
  return parsed.access_token;
}

export async function fetchChargesPage(url = CHARGES_URL) {
  if (!url.startsWith("https://api.lastlink.com/")) throw new LastlinkError("Página fora do host oficial da Lastlink.", 400);
  const token = await getLastlinkToken();
  await pace();
  let response: Response;
  try {
    response = await fetch(url, {
      headers: { authorization: `Bearer ${token}`, accept: "application/json" },
      signal: AbortSignal.timeout(20_000),
      cache: "no-store",
    });
  } catch {
    throw new LastlinkError("Consulta de cobranças indisponível.", 503);
  }
  if (response.status === 401) {
    tokenCache = null;
    throw new LastlinkError("A consulta de cobranças recusou o token.", 401);
  }
  const body = await response.text();
  if (!response.ok) throw new LastlinkError("A consulta de cobranças falhou.", response.status);
  try {
    return JSON.parse(body) as unknown;
  } catch {
    throw new LastlinkError("A consulta de cobranças não devolveu JSON.", 502);
  }
}

export function resetLastlinkTokenCache() {
  tokenCache = null;
}
