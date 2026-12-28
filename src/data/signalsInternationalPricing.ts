import { ELITE_PRICE_REFERENCE } from "./eliteLastlinkPricingPt";
import type { EstablishedLocale } from "../i18n/locales";

type SignalPeriodLabels = readonly [string, string, string, string];

/** Paid international Elite plans, in the checkout order: 1 / 3 / 6 / 12 months. */
export const internationalSignalPeriodLabels = {
  en: ["MONTHLY","3 MONTHS","6 MONTHS","ANNUAL"],
  es: ["MENSUAL","TRIMESTRAL","SEMESTRAL","ANUAL"],
  fr: ["MENSUEL","3 MOIS","6 MOIS","ANNUEL"],
  de: ["MONATLICH","3 MONATE","6 MONATE","JÄHRLICH"],
  it: ["MENSILE","3 MESI","6 MESI","ANNUALE"],
  ar: ["شهري","3 أشهر","6 أشهر","سنوي"],
  fa: ["ماهانه","۳ ماهه","۶ ماهه","سالانه"],
  hi: ["मासिक","3 महीने","6 महीने","वार्षिक"],
  ur: ["ماہانہ","۳ ماہ","۶ ماہ","سالانہ"],
  bn: ["মাসিক","৩ মাস","৬ মাস","বার্ষিক"],
  tr: ["AYLIK","3 AY","6 AY","YILLIK"],
  ru: ["ЕЖЕМЕС.","3 МЕС.","6 МЕС.","ГОД"],
  id: ["BULANAN","3 BULAN","6 BULAN","TAHUNAN"],
  vi: ["THÁNG","3 THÁNG","6 THÁNG","NĂM"],
  th: ["รายเดือน","3 เดือน","6 เดือน","รายปี"],
  tl: ["BUWANAN","3 BUWAN","6 NA BUWAN","TAUNAN"],
  zh: ["月付","3 个月","6 个月","年付"],
  ja: ["月額","3か月","6か月","年額"],
  ko: ["월간","3개월","6개월","연간"],
  pl: ["MIESIĘCZNIE","3 MIES.","6 MIES.","ROCZNIE"],
  he: ["חודשי","3 חודשים","6 חודשים","שנתי"],
} satisfies Record<Exclude<EstablishedLocale, "pt">, SignalPeriodLabels>;

export function getInternationalSignalPrices(locale: string): string[][] {
  const labels = internationalSignalPeriodLabels[locale as keyof typeof internationalSignalPeriodLabels]
    ?? internationalSignalPeriodLabels.en;
  return ELITE_PRICE_REFERENCE.map((plan, index) => [labels[index], `US$ ${plan.usd}`, ""]);
}
