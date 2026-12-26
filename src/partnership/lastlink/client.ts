const TOKEN_URL = "https://api.lastlink.com/oauth/token";
const CHARGES_URL = "https://api.lastlink.com/v1/charges";

type TokenCache = { value: string; expiresAt: number };
type Scope="sales:read"|"subscriptions:read"|"charges:read";
const tokenCache=new Map<Scope,TokenCache>();
let lastCall = 0;
let paceQueue:Promise<void>=Promise.resolve();
const bounded=(timeout:number,signal?:AbortSignal)=>signal?AbortSignal.any([signal,AbortSignal.timeout(timeout)]):AbortSignal.timeout(timeout);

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

function pace(signal?:AbortSignal) {
  const slot=paceQueue.then(async()=>{signal?.throwIfAborted();const wait=200-(Date.now()-lastCall);if(wait>0)await new Promise<void>(resolve=>setTimeout(resolve,wait));signal?.throwIfAborted();lastCall=Date.now();});
  paceQueue=slot.catch(()=>{});
  return slot;
}

export async function getLastlinkToken(scope:Scope="sales:read",signal?:AbortSignal) {
  signal?.throwIfAborted();
  const { clientId, clientSecret, configured } = credentials();
  if (!configured) throw new LastlinkError("LASTLINK_CLIENT_ID e LASTLINK_CLIENT_SECRET não estão configurados no servidor.", 503);
  const cached=tokenCache.get(scope);
  if(cached && cached.expiresAt > Date.now()+60_000)return cached.value;

  await pace(signal);
  let response: Response;
  try {
    response = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: clientId,
        client_secret: clientSecret,
        scope,
      }),
      signal: bounded(20_000,signal),
      redirect: "error",
      cache: "no-store",
    });
  } catch {
    throw new LastlinkError("Autenticação Lastlink indisponível.", 503);
  }
  const body = await response.text();
  if (!response.ok) throw new LastlinkError("Falha de autenticação Lastlink.", response.status);
  let parsed: { access_token?: string; expires_in?: number; token_type?: string };
  try {
    parsed = JSON.parse(body) as { access_token?: string; expires_in?: number; token_type?: string };
  } catch {
    throw new LastlinkError("Resposta de autenticação inválida.", 502);
  }
  if (!parsed.access_token) throw new LastlinkError("A autenticação não devolveu access_token.", 502);
  const expiresIn = typeof parsed.expires_in === "number" && parsed.expires_in > 0 ? parsed.expires_in : 300;
  tokenCache.set(scope,{ value: parsed.access_token, expiresAt: Date.now() + expiresIn * 1000 });
  return parsed.access_token;
}

export async function fetchChargesPage(url = CHARGES_URL) {
  if (!url.startsWith("https://api.lastlink.com/")) throw new LastlinkError("Página fora do host oficial da Lastlink.", 400);
  const token = await getLastlinkToken("charges:read");
  await pace();
  let response: Response;
  try {
    response = await fetch(url, {
      headers: { authorization: `Bearer ${token}`, accept: "application/json" },
      signal: AbortSignal.timeout(20_000),
      redirect: "error",
      cache: "no-store",
    });
  } catch {
    throw new LastlinkError("Consulta de cobranças indisponível.", 503);
  }
  if (response.status === 401) {
    tokenCache.clear();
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
  tokenCache.clear();
}

/** Official Sales API, separate from charges created by the public payment API. */
export async function fetchSalesPage(range:{from:string;to:string},cursor?:string,signal?:AbortSignal){
  const token=await getLastlinkToken("sales:read",signal);
  const url=new URL("https://api.lastlink.com/v1/sales");
  url.searchParams.set("soldFrom",range.from+"T00:00:00-03:00");
  url.searchParams.set("soldTo",range.to+"T23:59:59-03:00");
  url.searchParams.set("dateType","sold_at");
  url.searchParams.set("limit","50");
  if(cursor)url.searchParams.set("cursor",cursor);
  await pace(signal);
  let response:Response;
  try{response=await fetch(url,{headers:{authorization:"Bearer "+token,accept:"application/json"},cache:"no-store",redirect:"error",signal:bounded(20000,signal)});}
  catch{throw new LastlinkError("Consulta oficial de vendas indisponível.",503);}
  if(response.status===401){tokenCache.delete("sales:read");throw new LastlinkError("Credencial da Lastlink recusada.",401);}
  if(response.status===403)throw new LastlinkError("A credencial precisa de sales:read.",403);
  if(!response.ok)throw new LastlinkError("A consulta oficial de vendas falhou.",response.status);
  try{return await response.json() as unknown;}catch{throw new LastlinkError("Resposta de vendas inválida.",502);}
}

/** Official read-only subscription list. Never search by customer email. */
export async function fetchSubscriptionsPage(cursor?:string,signal?:AbortSignal){
 const token=await getLastlinkToken("subscriptions:read",signal);
 const url=new URL("https://api.lastlink.com/v1/subscriptions");url.searchParams.set("limit","100");if(cursor)url.searchParams.set("cursor",cursor);
 await pace(signal);let response:Response;
 try{response=await fetch(url,{headers:{authorization:"Bearer "+token,accept:"application/json"},cache:"no-store",redirect:"error",signal:bounded(20000,signal)});}catch{throw new LastlinkError("Consulta de assinaturas indisponível.",503);}
 if(response.status===401)tokenCache.delete("subscriptions:read");
 if(response.status===404)throw new LastlinkError("A Lastlink ainda não liberou a rota de assinaturas para esta conta.",404);
 if(response.status===403)throw new LastlinkError("A credencial precisa de subscriptions:read.",403);
 if(!response.ok)throw new LastlinkError("A consulta de assinaturas falhou.",response.status);
 try{return await response.json() as unknown;}catch{throw new LastlinkError("Resposta de assinaturas inválida.",502);}
}
