import { getPublisherArticlePath } from "./paths";

export type PilotLanguage = "pt" | "fr";
export type TreasuryScenario = "onTime" | "late" | "missing";
export const scenarioNames: readonly TreasuryScenario[] = ["onTime", "late", "missing"];
export const milestones = [0, 30, 45, 60, 75, 90] as const;
export type TreasuryDay = typeof milestones[number];
const initial = 300_000;
const dividend = 400_000;
const outflows: Partial<Record<TreasuryDay, number>> = { 30: 180_000, 60: 140_000, 90: 300_000 };
const deposits: Record<TreasuryScenario, TreasuryDay | null> = { onTime: 45, late: 75, missing: null };

export function treasuryScenario(scenario: TreasuryScenario) {
  let balance = initial;
  const rows = milestones.map((day) => {
    const inflow = deposits[scenario] === day ? dividend : 0;
    const outflow = outflows[day] ?? 0;
    balance += inflow - outflow;
    return { day, balance };
  });
  const firstDeficit = rows.find((r) => r.balance < 0) ?? null;
  const recovery = firstDeficit && rows.find((r) => r.day > firstDeficit.day && r.balance >= 0);
  return {
    rows,
    firstDeficit,
    duration: firstDeficit && recovery ? recovery.day - firstDeficit.day : null,
    ending: balance,
  };
}

const registry = {
  pt: {
    slug: "patrimonio-10-milhoes-caixa-90-dias",
    related: [{ slug: "a-arquitetura-de-um-multi-family-office", title: "A arquitetura de um Multi Family Office", description: "Como organizar investimentos, governança e sucessão para dar continuidade ao patrimônio." }],
  },
  fr: {
    slug: "un-patrimoine-de-10-millions-de-r-une-tresorerie-de-90-jours",
    related: [
      { slug: "larchitecture-dun-bureau-multifamilial", title: "L’architecture d’un bureau multifamilial", description: "Comment les familles organisent leurs investissements, leur gouvernance et leur succession." },
      { slug: "portefeuille-de-protection-comment-construire-une-richesse-preparee-pour-differents-scenarios-economiques", title: "Portefeuille de protection", description: "Comment préparer un patrimoine à différents scénarios économiques." },
    ],
  },
} as const;

type DocNode = { type?: string; text?: string; content?: DocNode[] };
const textOf = (n: DocNode): string => typeof n?.text === "string" ? n.text : Array.isArray(n?.content) ? n.content.map(textOf).join("") : "";
const tidy = (s: string) => s.normalize("NFC").replace(/[\s\u00a0\u202f]+/gu, " ").trim();
function cellValue(s: string) {
  const input = tidy(s);
  if (!input.includes("R$")) return null;
  const match = input.replace("R$", "").trim().match(/^([−-])?\s*(\d{1,3}(?:[ .]\d{3})*|\d+)\s*(mil)?$/iu);
  return match ? Number(match[2].replace(/[ .]/g, "")) * (match[3] ? 1000 : 1) * (match[1] ? -1 : 1) : null;
}
function tableRows(nodes: DocNode[]) {
  const table = nodes.find((node) => node?.type === "table");
  return Array.isArray(table?.content) ? table.content.map((r) => Array.isArray(r?.content) ? r.content.map(textOf) : []) : [];
}

export function getTreasuryPilot(language: string, slug: string, document: Record<string, unknown>) {
  if (language !== "pt" && language !== "fr") return null;
  if (registry[language].slug !== slug || document.type !== "doc" || !Array.isArray(document.content)) return null;
  const nodes: DocNode[] = document.content;
  const indices = [2, 3, 4].map((number) => nodes.findIndex((node) => node?.type === "heading" && tidy(textOf(node)).startsWith(`${number}. `)));
  const [two, three, four] = indices;
  if (two < 0 || three <= two || four <= three) return null;
  // Fail closed when the published article changes: the pilot has been approved only for these original example amounts and dates.
  const timeline = tableRows(nodes.slice(two + 1, three));
  if (timeline.length !== 5 || cellValue(timeline[1]?.[2] ?? "") !== initial) return null;
  const checks = treasuryScenario("missing").rows.filter((r) => [30, 60, 90].includes(r.day));
  if (checks.some(({ day, balance }, i) => {
    const row = timeline[i + 2];
    return !row?.[0]?.match(new RegExp(`\\b${day}\\b`)) || cellValue(row[1] ?? "") !== outflows[day] || cellValue(row[2] ?? "") !== balance;
  })) return null;
  const comparison = tableRows(nodes.slice(three + 1, four));
  if (comparison.length !== 4 || cellValue(comparison[0]?.[0]?.replace(/^.*?(?=R\$|\d)/u, "") ?? "") !== dividend) return null;
  if (scenarioNames.some((name, i) => {
    const row = comparison[i + 1];
    const day = deposits[name] ?? 90;
    return !row?.[0]?.match(new RegExp(`\\b${day}(?:e)?\\b`)) || cellValue(row[2] ?? "") !== treasuryScenario(name).ending;
  })) return null;
  // Place after the comparison and before the next heading, never over stored content.
  return {
    language: language as PilotLanguage,
    beforeHeading: tidy(textOf(nodes[four])),
    beforeCtaHeading: nodes.slice(four).flatMap(node => {
      const heading = node?.type === "heading" ? tidy(textOf(node)) : "";
      return /(?:Continue a leitura no Canal Lobo|Poursuivez votre lecture sur le Canal Lobo)$/iu.test(heading) ? [heading] : [];
    })[0] ?? null,
    related: registry[language].related.map(({ slug: nextSlug, title, description }) => ({
      title, description, href: getPublisherArticlePath(language, nextSlug),
    })),
  };
}
