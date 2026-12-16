import { isSupportedLocale, type SupportedLocale } from "../i18n/locales";

export const FAQ_DATA_TTL_SECONDS = 900;
export const PRIVATE_PUBLIC_FAQ_TAG = "published-private-faq";
export const SELECT_PUBLIC_FAQ_TAG = "published-select-faq";

/** Bound public cache keys to known locales; do not cache arbitrary query variants at the CDN. */
export function publicFaqRequest(url: string): { locale: SupportedLocale; cacheable: boolean } {
  const { searchParams } = new URL(url);
  const values = searchParams.getAll("locale");
  const requested = values[0];
  if (!requested) return { locale: "pt", cacheable: searchParams.size === 0 };
  if (!isSupportedLocale(requested)) return { locale: "en", cacheable: false };
  return { locale: requested, cacheable: searchParams.size === 1 && values.length === 1 };
}

export function publicFaqHeaders(cacheable: boolean, fallback = false): HeadersInit {
  // Keep a brief public edge lifetime so editorial changes do not wait for the data TTL.
  return cacheable
    ? { "Cache-Control": "public, max-age=0, must-revalidate", "Vercel-CDN-Cache-Control": fallback ? "public, s-maxage=30" : "public, s-maxage=60" }
    : { "Cache-Control": "no-store" };
}
