import { isSupportedLocale, type SupportedLocale } from "../i18n/locales";

export const FAQ_DATA_TTL_SECONDS = 900;
export const PRIVATE_PUBLIC_FAQ_TAG = "published-private-faq";
export const SELECT_PUBLIC_FAQ_TAG = "published-select-faq";

/** Bound public data cache keys to known locales, even for noncanonical requests. */
export function publicFaqRequest(url: string): { locale: SupportedLocale; cacheable: boolean } {
  const { searchParams } = new URL(url);
  const values = searchParams.getAll("locale");
  const requested = values[0];
  if (!requested) return { locale: "pt", cacheable: searchParams.size === 0 };
  if (!isSupportedLocale(requested)) return { locale: "en", cacheable: false };
  return { locale: requested, cacheable: searchParams.size === 1 && values.length === 1 };
}

export function publicFaqHeaders(): HeadersInit {
  // Tag invalidation handles the data cache. Avoid a second CDN/browser cache
  // that can keep displaying withdrawn questions after the Admin revalidates.
  return { "Cache-Control": "no-store", "Vercel-CDN-Cache-Control": "no-store" };
}
