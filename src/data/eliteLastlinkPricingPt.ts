export type EliteLastlinkPlanPt = {
  period: string;
  validity: string;
  total: string;
  badge?: string;
  featured?: boolean;
};

/** Tabela Lastlink (Canal Elite), fonte única dos totais à vista em BRL. */
export const ELITE_LASTLINK_PLANS_PT: EliteLastlinkPlanPt[] = [
  {
    period: "Mensal",
    validity: "1 mês de assinatura",
    total: "R$ 164,00",
  },
  {
    period: "Trimestral",
    validity: "3 meses de assinatura",
    total: "R$ 437,00",
  },
  {
    period: "Semestral",
    validity: "6 meses de assinatura",
    total: "R$ 805,00",
  },
  {
    period: "Anual",
    validity: "12 meses de assinatura",
    total: "R$ 1.335,00",
    badge: "MAIOR ECONOMIA",
    featured: true,
  },
];

export const ELITE_LASTLINK_PRICE_SUMMARY_PT = ELITE_LASTLINK_PLANS_PT
  .map(({ period, total }) => `${period}: ${total}`)
  .join(" · ") + " (à vista).";
