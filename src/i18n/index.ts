import { ar } from "./ar";
import { en } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import { de } from "./de";
import { fa } from "./fa";
import { hi } from "./hi";
import { id } from "./id";
import { it } from "./it";
import { ja } from "./ja";
import { ko } from "./ko";
import { pt } from "./pt";
import { pl } from "./pl";
import { zh } from "./zh";
import { bn } from "./bn";
import { ur } from "./ur";
import { ru } from "./ru";
import { th } from "./th";
import { tl } from "./tl";
import { tr } from "./tr";
import { vi } from "./vi";
import { he } from "./he";
import { uk } from "./uk";
import { ms } from "./ms";
export {
  DEFAULT_LOCALE,
  RTL_LOCALES,
  SUPPORTED_LOCALES,
  isRtlLocale,
  isSupportedLocale,
  localeToHtmlLang,
  type Locale,
  type SupportedLocale,
} from "./locales";
import { isLimitedWebsiteLocale, SUPPORTED_LOCALES, type SupportedLocale } from "./locales";
import { getFormigaChannelUrl } from "../data/whatsappChannels";
import { localizedPath } from "./routing";

export type TranslationSchema = typeof en;

const translationMap = {
  pt,
  en,
  es,
  fr,
  it,
  de,
  fa,
  hi,
  ar,
  tr,
  id,
  vi,
  th,
  ru,
  ur,
  bn,
  ja,
  ko,
  zh,
  pl,
  tl,
  he,
  uk,
  ms,
} satisfies Record<SupportedLocale, TranslationSchema>;

// Os botões de entrada gratuitos usam o mesmo diretório oficial de canais.
// Preserve os textos e as demais URLs de cada idioma.
export const translations: Record<string, TranslationSchema> = Object.fromEntries(
  SUPPORTED_LOCALES.map((locale) => {
    const copy = translationMap[locale];
    return [locale, {
      ...copy,
      freeChannel: {
        ...copy.freeChannel,
        link: isLimitedWebsiteLocale(locale) ? localizedPath("/canais-whatsapp", locale) : getFormigaChannelUrl(locale, copy.freeChannel.link),
      },
    }];
  }),
);
