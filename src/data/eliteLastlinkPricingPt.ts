export type EliteLastlinkPlanPt = {
  period: string;
  validity: string;
  total: string;
  monthlyEquivalent: string;
  badge?: string;
  featured?: boolean;
};

/** Referência do checkout Lastlink CE761BB8E, antes de cupons.
 * Atualize os quatro totais na mesma edição após conferir a oferta.
 * USD indica a tabela internacional, não uma cotação implícita do checkout nacional.
 */
export const ELITE_LASTLINK_REFERENCE_DATE_BR = "19/12/2026";

export const ELITE_PRICE_REFERENCE = [
  { months: 1, periodPt: "Mensal", validityPt: "1 mês de assinatura", totalBrlCents: 16400, usd: 30 },
  { months: 3, periodPt: "Trimestral", validityPt: "3 meses de assinatura", totalBrlCents: 43700, usd: 80 },
  { months: 6, periodPt: "Semestral", validityPt: "6 meses de assinatura", totalBrlCents: 80500, usd: 145 },
  { months: 12, periodPt: "Anual", validityPt: "12 meses de assinatura", totalBrlCents: 133500, usd: 240 },
] as const;

export function eliteBrl(cents: number, locale: "pt-BR" | "en-US" = "pt-BR") {
  return "R$ " + new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export const ELITE_LASTLINK_PLANS_PT: EliteLastlinkPlanPt[] = ELITE_PRICE_REFERENCE.map(plan => ({
  period: plan.periodPt,
  validity: plan.validityPt,
  total: eliteBrl(plan.totalBrlCents),
  monthlyEquivalent: `${eliteBrl(Math.round(plan.totalBrlCents / plan.months))}/mês`,
  ...(plan.months === 12 ? { badge: "MAIOR ECONOMIA", featured: true } : {}),
}));

export const ELITE_LASTLINK_HERO_MONTHLY_PT = ELITE_LASTLINK_PLANS_PT[3].monthlyEquivalent;

export function elitePartnerPriceSummary(
  periods: readonly [string, string, string, string],
  locale: "pt-BR" | "en-US" = "pt-BR",
) {
  return ELITE_PRICE_REFERENCE.map((plan, index) =>
    `${periods[index]} ${eliteBrl(plan.totalBrlCents, locale)} (US$ ${plan.usd})`,
  ).join(" · ");
}
