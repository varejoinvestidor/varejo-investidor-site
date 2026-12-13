import { isSupportedLocale, SUPPORTED_LOCALES, type SupportedLocale } from "../../i18n/locales";
import { complementCopy } from "./articleComplementCopy";

export const complementIds = ["mfo-layers", "india-fx"] as const;
export type ComplementId = typeof complementIds[number];
type Anchor = { slug: string; before: string; after: string };
type Publication = Partial<Record<ComplementId, Anchor>>;
// Populate from the confirmed canonical locale route and public article body, never from translated slug guesses.
const published: Partial<Record<SupportedLocale, Publication>> = {
  pt: {
    "mfo-layers": { slug: "a-arquitetura-de-um-multi-family-office", after: "2. A arquitetura: sete camadas de organização patrimonial", before: "3. O que os dados internacionais revelam?" },
    "india-fx": { slug: "india-a-nova-fronteira-do-capital-global", after: "Os riscos que podem alterar a trajetória", before: "Crescimento econômico não significa valorização automática" },
  },
  fr: {
    "mfo-layers": { slug: "larchitecture-dun-bureau-multifamilial", after: "2. L'architecture : sept couches de l'organisation du patrimoine", before: "3. Qu'est-ce que les données internationales révèlent ?" },
    "india-fx": { slug: "inde-la-nouvelle-frontiere-du-capital-mondial", after: "Les risques qui peuvent altérer la trajectoire", before: "La croissance économique ne signifie pas une appréciation automatique" },
  },
};
type DocNode = { type?: string; text?: string; content?: DocNode[] };
export const normalizeFeatureHeading = (value: string) => value.normalize("NFC").replace(/[\s\u00a0\u202f]+/gu, " ").trim();
function textOf(node: DocNode): string {
  return typeof node?.text === "string" ? node.text : Array.isArray(node?.content) ? node.content.map(textOf).join("") : "";
}

export function getArticleComplements(language: string, slug: string, document: Record<string, unknown>) {
  if (!isSupportedLocale(language) || !complementCopy[language] || !published[language] ||
      document?.type !== "doc" || !Array.isArray(document.content)) return [];
  const headings = (document.content as DocNode[])
    .filter((node) => node?.type === "heading")
    .map((node) => normalizeFeatureHeading(textOf(node)));
  return complementIds.flatMap((id) => {
    const entry = published[language]?.[id];
    if (!entry || slug !== entry.slug) return [];
    const heading = normalizeFeatureHeading(entry.before);
    const after = headings.indexOf(normalizeFeatureHeading(entry.after));
    const before = headings.indexOf(heading);
    if (after < 0 || before <= after || headings.lastIndexOf(heading) !== before) return [];
    return [{ id, heading, language }];
  });
}

export const editorialComplementCoverage = SUPPORTED_LOCALES.map((language) => ({
  language,
  dictionaryComplete: Boolean(complementCopy[language]),
  approvedRoutes: complementIds.filter((id) => Boolean(published[language]?.[id])),
}));
