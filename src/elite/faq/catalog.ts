import portuguese from "./pt.json";

export const ELITE_FAQ_PRODUCT = "elite";
export const ELITE_FAQ_MAX_ANSWER = 600;
export const eliteFaqCategories = [
  { id: "sobre", label: "Sobre o Canal Elite", mark: "◇" },
  { id: "funcionamento", label: "Funcionamento dos sinais", mark: "⇄" },
  { id: "ichimoku", label: "Metodologia Ichimoku", mark: "⌁" },
  { id: "mercados", label: "Mercados, corretoras e plataformas", mark: "▦" },
  { id: "risco", label: "Capital, risco e execução", mark: "△" },
  { id: "resultados", label: "Resultados e transparência", mark: "≋" },
  { id: "assinaturas", label: "Assinaturas, pagamentos e acesso", mark: "◎" },
  { id: "educacao", label: "Educação, suporte e evolução", mark: "▤" },
] as const;
export type EliteFaqCategory = (typeof eliteFaqCategories)[number]["id"];
export interface EliteFaqItem {
  n: number;
  slug: string;
  category: EliteFaqCategory;
  q: string;
  a: string;
  priority: boolean;
  keywords?: string;
}
export function isEliteFaqCategory(value: string): value is EliteFaqCategory {
  return eliteFaqCategories.some(({id}) => id === value);
}
export const eliteFaqPt: readonly EliteFaqItem[] = portuguese.map((item) => {
  if (!isEliteFaqCategory(item.category)) throw new Error("Categoria inválida no FAQ Elite.");
  return {...item, category: item.category};
});
export function normalizeFaqText(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}
