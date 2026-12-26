export const PUBLISHER_CATALOG_TAG = "publisher-public-article-catalog";
export const PUBLISHER_CATALOG_TTL_SECONDS = 300;
export const PUBLISHER_CATALOG_RECOVERY_AFTER_SECONDS = PUBLISHER_CATALOG_TTL_SECONDS * 2;
export const PUBLISHER_CATALOG_MAX_AGE_SECONDS = 24 * 60 * 60;

/** Snapshot media is limited to unsigned, stable public catalog URLs. */
export function publicCatalogImage(src: string | null, siteOrigin: string, storageOrigin?: string): string | null {
  if (!src || /[\\?#]|%2[ef]|%5c|(?:^|\/)\.\.?\//i.test(src)) return null;
  const localMedia = /^\/(?:images|banners|characters|uploads|og|brand)\//;
  if (src.startsWith("/") && !src.startsWith("//")) return localMedia.test(src) ? src : null;
  try {
    const url = new URL(src);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    if (url.origin === siteOrigin && localMedia.test(url.pathname)) return src;
    if (url.origin === storageOrigin && url.pathname.startsWith("/storage/v1/object/public/")) return src;
    return null;
  } catch {
    return null;
  }
}

export function classifyCatalogSnapshot(capturedAt: string, nowMs: number): "current" | "snapshot" | "unavailable" {
  const age = nowMs - Date.parse(capturedAt);
  if (!Number.isFinite(age) || age < 0 || age >= PUBLISHER_CATALOG_MAX_AGE_SECONDS * 1000) return "unavailable";
  return age >= PUBLISHER_CATALOG_TTL_SECONDS * 1000 ? "snapshot" : "current";
}

/** A CDN response must not outlive the remaining verified freshness window. */
export function catalogCdnFreshSeconds(capturedAt: string | null, nowMs: number): number {
  if (!capturedAt) return 0;
  const age = nowMs - Date.parse(capturedAt);
  if (!Number.isFinite(age) || age < 0) return 0;
  return Math.max(0, Math.min(60, Math.floor((PUBLISHER_CATALOG_TTL_SECONDS * 1000 - age) / 1000)));
}
