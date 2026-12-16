import type { SupportedLocale } from "../i18n/locales";

export type FaqAnswer = { q: string; a: string };
type LocalePack = { SELECT: FaqAnswer[]; PRIVATE: FaqAnswer[] };
const LOADERS: Partial<Record<SupportedLocale, () => Promise<LocalePack>>> = {
  fr: () => import("./fr"),
  de: () => import("./de"),
  it: () => import("./it"),
  ar: () => import("./ar"),
  fa: () => import("./fa"),
  hi: () => import("./hi"),
  ur: () => import("./ur"),
  bn: () => import("./bn"),
  tr: () => import("./tr"),
  ru: () => import("./ru"),
  id: () => import("./id"),
  vi: () => import("./vi"),
  th: () => import("./th"),
  tl: () => import("./tl"),
  zh: () => import("./zh"),
  ja: () => import("./ja"),
  ko: () => import("./ko"),
  pl: () => import("./pl"),
  he: () => import("./he"),
};

export const ADDITIONAL_FAQ_LOCALES = Object.keys(LOADERS) as SupportedLocale[];

export async function loadFaqLocale(locale: SupportedLocale): Promise<LocalePack | undefined> {
  return LOADERS[locale]?.();
}
