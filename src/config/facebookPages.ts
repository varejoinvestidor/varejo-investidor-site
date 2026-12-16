import type { Locale, SupportedLocale } from "../i18n";

/** Destinos confirmados em Suas Páginas. Sem fallback entre idiomas. */
export const LOCALIZED_FACEBOOK_PAGE_URLS = {
  pt: "https://www.facebook.com/114692027101545",
  fr: "https://www.facebook.com/1485646831291605",
  ar: "https://www.facebook.com/profile.php?id=61593082917888",
  es: "https://www.facebook.com/profile.php?id=61592611613893",
  hi: "https://www.facebook.com/100861279114560",
  tr: "https://www.facebook.com/profile.php?id=61592807468820",
  id: "https://www.facebook.com/1501172079749154",
  ko: "https://www.facebook.com/profile.php?id=61595854646879",
  bn: "https://www.facebook.com/profile.php?id=61597810761771",
  pl: "https://www.facebook.com/profile.php?id=61597579921729",
  it: "https://www.facebook.com/profile.php?id=61597662658075",
  tl: "https://www.facebook.com/profile.php?id=61597699826345",
  ur: "https://www.facebook.com/profile.php?id=61597261875449",
  th: "https://www.facebook.com/profile.php?id=61597739934925",
  ru: "https://www.facebook.com/VarejoInvestidorRusso/",
  en: "https://www.facebook.com/Varejoinvestidorglobal",
  vi: "https://www.facebook.com/profile.php?id=61597520124402",
  ja: "https://www.facebook.com/profile.php?id=61593191423011",
  fa: "https://www.facebook.com/profile.php?id=61592546471461",
  de: "https://www.facebook.com/profile.php?id=61592739611352",
} as const satisfies Partial<Record<SupportedLocale, string>>;

export function getFacebookPageUrl(locale: Locale): string | undefined {
  return LOCALIZED_FACEBOOK_PAGE_URLS[locale as keyof typeof LOCALIZED_FACEBOOK_PAGE_URLS];
}
