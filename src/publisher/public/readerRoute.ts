import { isSupportedLocale, type SupportedLocale } from "../../i18n/locales";
import { READER_VERSION, type ArticleReader } from "./readerPayload";

export const VAREJO_APP_READER_ORIGIN = "https://varejo-investidor-app-previa.nimblereed2048.chatgpt.site";
const READER_BODY_LIMIT = 512_000;
const SLUG = /^[\p{L}\p{N}][\p{L}\p{M}\p{N}_-]{0,239}$/u;
const fullOrigin = "https://www.varejoinvestidor.com";

export function readerCors(origin: string | null): Headers | null {
  if (origin !== null && origin !== VAREJO_APP_READER_ORIGIN && origin !== fullOrigin) return null;
  const headers = new Headers({ Vary: "Origin", "X-Content-Type-Options": "nosniff" });
  if (origin) headers.set("Access-Control-Allow-Origin", origin);
  return headers;
}
function respond(status: number, value: unknown, headers: Headers) {
  headers.set("Content-Type", "application/json; charset=utf-8");
  headers.set("Cache-Control", status === 200 ? "public, max-age=0, must-revalidate" : "no-store");
  // The underlying public article query already has tag revalidation on publication/unpublication.
  headers.set("Vercel-CDN-Cache-Control", status === 200 ? "public, s-maxage=60" : "no-store");
  const body = JSON.stringify(value);
  if (status === 200 && new TextEncoder().encode(body).length > READER_BODY_LIMIT) {
    return respond(422, { version: READER_VERSION, error: "too_large" }, headers);
  }
  return new Response(body, { status, headers });
}
function blocked() {
  return respond(403, { version: READER_VERSION, error: "origin_not_allowed" }, new Headers({ Vary: "Origin", "X-Content-Type-Options": "nosniff" }));
}

export function createArticleReaderGet(load: (locale: SupportedLocale, slug: string) => Promise<ArticleReader | null>) {
  return async (request: Request) => {
    const headers = readerCors(request.headers.get("origin"));
    if (!headers) return blocked();
    const query = new URL(request.url).searchParams;
    const language = query.get("idioma");
    const slug = query.get("slug");
    if (query.getAll("idioma").length !== 1 || query.getAll("slug").length !== 1 ||
        !isSupportedLocale(language) || !slug || slug !== slug.normalize("NFC") || !SLUG.test(slug)) {
      return respond(400, { version: READER_VERSION, error: "invalid_query" }, headers);
    }
    try {
      const article = await load(language, slug);
      return article && article.language === language && article.slug === slug
        ? respond(200, { version: READER_VERSION, article }, headers)
        : respond(404, { version: READER_VERSION, error: "not_found" }, headers);
    } catch {
      return respond(503, { version: READER_VERSION, error: "unavailable" }, headers);
    }
  };
}
export function articleReaderOptions(request: Request) {
  const headers = readerCors(request.headers.get("origin"));
  if (!headers) return blocked();
  const method = request.headers.get("access-control-request-method");
  if (method !== "GET") return respond(405, { version: READER_VERSION, error: "method_not_allowed" }, headers);
  headers.set("Access-Control-Allow-Methods", "GET, OPTIONS");
  headers.set("Access-Control-Max-Age", "600");
  headers.set("Cache-Control", "no-store");
  return new Response(null, { status: 204, headers });
}
