import { establishedLocaleForContent, type EstablishedLocale } from "../i18n/locales";
import { brazilInstitutionBrands, globalInstitutionBrands, type InstitutionBrand } from "./institutionBrands";
import { institutionLocalesAsia } from "./institutionLocalesAsia";
import { institutionLocalesEurope } from "./institutionLocalesEurope";
import { institutionLocalesWest } from "./institutionLocalesWest";
import { institutionLocalesMiddleEast } from "./institutionLocalesMiddleEast";
import { institutionLocalesSouth } from "./institutionLocalesSouth";

type LocalListing = { label: string; markets: string; brands: readonly InstitutionBrand[] };
const listing = {
  pt: { label: "Instituições locais", markets: "Brasil", brands: brazilInstitutionBrands },
  ...institutionLocalesAsia,
  ...institutionLocalesEurope,
  ...institutionLocalesWest,
  ...institutionLocalesMiddleEast,
  ...institutionLocalesSouth,
} satisfies Record<EstablishedLocale, LocalListing>;

const globalLabelByLocale = {
  pt: "Instituições globais", en: "Global institutions", es: "Instituciones globales", fr: "Institutions internationales",
  de: "Internationale Institute", it: "Istituzioni globali", ar: "مؤسسات مالية عالمية", fa: "مؤسسات مالی جهانی",
  hi: "वैश्विक वित्तीय संस्थान", ur: "عالمی مالیاتی ادارے", bn: "বৈশ্বিক আর্থিক প্রতিষ্ঠান", tr: "Küresel finans kuruluşları",
  ru: "Международные финансовые организации", id: "Lembaga keuangan global", vi: "Tổ chức tài chính toàn cầu",
  th: "สถาบันการเงินระดับโลก", tl: "Mga pandaigdigang institusyong pinansyal", zh: "全球金融机构",
  ja: "グローバル金融機関", ko: "글로벌 금융기관", pl: "Międzynarodowe instytucje finansowe", he: "מוסדות פיננסיים גלובליים",
} satisfies Record<EstablishedLocale, string>;

export function getInstitutionLocaleCatalog(locale: string) {
  const lang = establishedLocaleForContent(locale);
  const local = listing[lang];
  const shown = new Set<string>(local.brands.map(brand => brand.domain.toLowerCase().replace(/^www\./, "")));
  return {
    lang,
    local,
    global: {
      label: globalLabelByLocale[lang],
      brands: globalInstitutionBrands.filter(brand => !shown.has(brand.domain.toLowerCase().replace(/^www\./, ""))),
    },
  };
}
