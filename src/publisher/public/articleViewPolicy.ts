export const ARTICLE_VIEW_WINDOW_MS = 30_000;
const articleIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isPublisherArticleId(value: unknown): value is string {
  return typeof value === "string" && articleIdPattern.test(value);
}

/** Do not let unrelated origins or requests explicitly marked as prefetch count as views. */
export function isArticleViewRequest(headers: Headers) {
  const site = headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;
  const purpose = `${headers.get("purpose") ?? ""} ${headers.get("sec-purpose") ?? ""}`;
  return !/prefetch|prerender/i.test(purpose);
}

export function isRecentArticleView(previous: unknown, now: number) {
  return typeof previous === "number" && Number.isFinite(previous) && now >= previous && now - previous < ARTICLE_VIEW_WINDOW_MS;
}
