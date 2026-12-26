import { CONSENT_VERSION, optedInCookie, sameOriginPost } from "../../../../src/analytics/measurementProtocol";
import { createPublisherServiceClient } from "../../../../src/publisher/supabase/service";
import { isArticleViewRequest, isPublisherArticleId } from "../../../../src/publisher/public/articleViewPolicy";

export async function POST(request: Request) {
  const empty = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });
  if (!sameOriginPost(request) || !optedInCookie(request.headers) ||
      request.headers.get("x-vi-measurement") !== CONSENT_VERSION || !isArticleViewRequest(request.headers)) return empty(403);
  // Read at most one small UUID; don't buffer unbounded invalid request bodies.
  const reader = request.body?.getReader();
  if (!reader) return empty(400);
  let id = "";
  try {
    const decoder = new TextDecoder();
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value.byteLength > 36 || id.length + value.byteLength > 36) {
        void reader.cancel();
        return empty(400);
      }
      id += decoder.decode(value);
    }
  } catch {
    return empty(400);
  }
  if (!isPublisherArticleId(id)) return empty(400);
  const db = createPublisherServiceClient();
  if (!db) {
    console.warn("[publisher-article-view] service unavailable");
    return empty(503);
  }
  // Existing RPC checks published status and publication date in the database.
  const { error } = await db.rpc("increment_article_views", { article_id: id });
  if (error) {
    // Operational diagnostic only: no identifiers, URLs, cookie or message contents.
    console.warn("[publisher-article-view] RPC unavailable");
    return empty(503);
  }
  return empty(204);
}
