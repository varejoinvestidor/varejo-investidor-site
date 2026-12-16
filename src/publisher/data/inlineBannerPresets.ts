import { getWhatsAppChannelUrl, siteLocaleToWhatsAppLocale, whatsappChannels, whatsappLandingCopy } from "../../data/whatsappChannels";
import { isSupportedLocale } from "../../i18n/locales";
import { localizedPath, normalizeUrlLocaleSegment } from "../../i18n/routing";
import type { InlineBannerData, InlineBannerPreset } from "../blocks/editorialBlocks";
import { BRAND_BANNER_ART } from "../../data/brandBannerMedia";

export const INLINE_BANNER_NAMES: Record<InlineBannerPreset, string> = {
  formiga: "Canal Formiga", lobo: "Canal Lobo", elite: "Elite", educacao: "Formação", select: "Select", private: "Private",
};
const PRODUCT_PATHS = { elite: "/sinais", educacao: "/educacao", select: "/select", private: "/private" } as const;
const educationLabels: Record<string, string> = {
  pt: "Formação", es: "Formación", en: "Training", fr: "Formation", de: "Ausbildung", it: "Formazione",
  ru: "Обучение", vi: "Đào tạo", th: "การเรียนรู้", hi: "प्रशिक्षण", ar: "التدريب", ja: "学習",
  ko: "교육", zh: "课程", fa: "آموزش", tl: "Pagsasanay", pl: "Szkolenie", id: "Pelatihan",
  tr: "Eğitim", bn: "প্রশিক্ষণ", ur: "تربیت",
};

export function inlineBannerPresetInfo(preset: InlineBannerPreset, language: string) {
  const requested = language.trim().toLowerCase().split("-")[0] || "pt";
  const locale = normalizeUrlLocaleSegment(requested) ?? (isSupportedLocale(requested) ? requested : "en");
  const channelLocale = siteLocaleToWhatsAppLocale(language);
  const isChannel = preset === "formiga" || preset === "lobo";
  const href = isChannel
    ? getWhatsAppChannelUrl(language, preset) ?? getWhatsAppChannelUrl("en", preset) ?? ""
    : localizedPath(PRODUCT_PATHS[preset], locale);
  const channelDestination = isChannel && locale !== "en" && locale !== "pt"
    && href === whatsappChannels.en?.[preset] ? "en" : null;
  const label = isChannel
    ? whatsappLandingCopy[channelLocale ?? "en"][preset].button
    : preset === "educacao" ? educationLabels[locale] ?? educationLabels.en : INLINE_BANNER_NAMES[preset];
  return {
    image: BRAND_BANNER_ART[preset], alt: label, href, locale,
    label, channelDestination,
  };
}

export function resolveInlineBanner(data: InlineBannerData, language: string): InlineBannerData {
  if (!data.preset) return data;
  const { image, href } = inlineBannerPresetInfo(data.preset, language);
  // A nonempty descriptive alt is editorial copy and remains editable.
  return { ...data, image, href };
}
