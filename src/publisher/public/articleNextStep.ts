type NextStep = { label: string; href: `/${string}`; detail: string };

const ptNextSteps: ReadonlyMap<string, NextStep> = new Map([
  ["o-dinheiro-que-sobra-no-papel-mas-nao-na-conta", {
    label: "Conhecer a trilha Formiga",
    href: "/nivel-formiga",
    detail: "Depois de revisar as datas das contas, aprofunde a organização do orçamento e a construção da reserva.",
  }],
  ["o-tamanho-da-sua-base-define-o-tamanho-da-sua-aposentadoria", {
    label: "Simular aportes e prazos",
    href: "/ferramentas/calculadora-juros-compostos",
    detail: "Compare prazos e aportes com valores hipotéticos. A simulação não prevê rentabilidade.",
  }],
  ["teste-de-estresse-patrimonial-o-que-fazer-antes-de-faltar-caixa", {
    label: "Explorar o Raio-X da Carteira Global",
    href: "/ferramentas/raio-x-carteira-global",
    detail: "Depois de testar o caixa, examine como a carteira se distribui entre ativos e mercados.",
  }],
]);

export function articleNextStep(language: string, slug: string): NextStep | undefined {
  return language === "pt" ? ptNextSteps.get(slug) : undefined;
}

const relatedHeadings: Record<string, string> = {
  pt: "Artigos relacionados", en: "Related articles", es: "Artículos relacionados",
  fr: "Articles similaires", de: "Ähnliche Artikel", it: "Articoli correlati",
  ar: "مقالات ذات صلة", fa: "مقاله‌های مرتبط", hi: "संबंधित लेख",
  ur: "متعلقہ مضامین", bn: "সম্পর্কিত নিবন্ধ", tr: "İlgili makaleler",
  ru: "Похожие статьи", id: "Artikel terkait", vi: "Bài viết liên quan",
  th: "บทความที่เกี่ยวข้อง", tl: "Mga kaugnay na artikulo", zh: "相关文章",
  ja: "関連記事", ko: "관련 기사", pl: "Powiązane artykuły", he: "מאמרים קשורים",
  uk: "Схожі статті", ms: "Artikel berkaitan",
};

export function relatedArticlesHeading(language: string) {
  return Object.hasOwn(relatedHeadings, language) ? relatedHeadings[language] : relatedHeadings.en;
}
