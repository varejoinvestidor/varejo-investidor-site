export type EliteLastlinkPlanPt = {
  period: string;
  validity: string;
  total: string;
  monthlyEquivalent: string;
  badge?: string;
  featured?: boolean;
};

/** Tabela Lastlink (Canal Elite), somente exibição PT-BR em /servicos e /sinais. */
export const ELITE_LASTLINK_PLANS_PT: EliteLastlinkPlanPt[] = [
  {
    period: "Mensal",
    validity: "1 mês de assinatura",
    total: "R$ 157,50",
    monthlyEquivalent: "R$ 157,50/mês",
  },
  {
    period: "Trimestral",
    validity: "3 meses de assinatura",
    total: "R$ 420,00",
    monthlyEquivalent: "R$ 140,00/mês",
  },
  {
    period: "Semestral",
    validity: "6 meses de assinatura",
    total: "R$ 761,25",
    monthlyEquivalent: "R$ 126,88/mês",
  },
  {
    period: "Anual",
    validity: "12 meses de assinatura",
    total: "R$ 1.260,00",
    monthlyEquivalent: "R$ 105,00/mês",
    badge: "MAIOR ECONOMIA",
    featured: true,
  },
];

export const ELITE_LASTLINK_HERO_MONTHLY_PT = ELITE_LASTLINK_PLANS_PT[3].monthlyEquivalent;

/** Prices displayed by the site. The actual checkout remains authoritative. */
export const ELITE_LASTLINK_URL = "https://lastlink.com/p/CE761BB8E/checkout-payment/";

export const ELITE_STRIPE_LINKS = [
  "https://buy.stripe.com/28E3cuccK1dEaub26QdfG01",
  "https://buy.stripe.com/aFa5kC7Wu6xY1XF9zidfG02",
  "https://buy.stripe.com/fZubJ00u28G631J26QdfG03",
  "https://buy.stripe.com/3cI4gy2Ca1dE59Rh1KdfG04",
] as const;

const usdTotals = [30, 80, 145, 240] as const;

export const ELITE_OFFERS = ELITE_LASTLINK_PLANS_PT.map((plan, index) => ({
  ...plan,
  usd: `US$ ${usdTotals[index]}`,
  stripeUrl: ELITE_STRIPE_LINKS[index],
  months: [1, 3, 6, 12][index],
}));
