import { isSupportedLocale } from "../../i18n/locales";
import { localizedPath, normalizeUrlLocaleSegment } from "../../i18n/routing";

const nonPublic = new Set(["admin", "api", "auth", "banners-preview", "_next"]);
const noRecovery = new Set(["idioma", "cancelado", "sucesso"]);

export function publicRecoveryPath(pathname: string | null | undefined, requestedLocale?: string | null) {
  const parts = (pathname ?? "").toLowerCase().split("/").filter(Boolean);
  const prefix = normalizeUrlLocaleSegment(parts[0]);
  const publicParts = prefix ? parts.slice(1) : parts;
  const isProtected = nonPublic.has(publicParts[0]);
  const isHome = !publicParts.length || (publicParts.length === 1 && publicParts[0] === "home");
  const locale = prefix ?? (isSupportedLocale(requestedLocale) ? requestedLocale : "pt");

  return {
    home: localizedPath("/", locale),
    isPublic: !isProtected,
    canRecover: Boolean(pathname) && !isProtected && !isHome && !noRecovery.has(publicParts[0]),
    language: locale === "pt" ? "pt" as const : "en" as const,
  };
}
