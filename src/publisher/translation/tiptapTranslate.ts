import { translateTexts, langPairForTarget } from "./mymemory";

type TipTapNode = { type: string; text?: string; content?: TipTapNode[] };

export async function translateTipTapDocument(
  doc: Record<string, unknown>, sourceLang: string, targetLang: string,
): Promise<Record<string, unknown>> {
  return (await translateArticleBatch({ content: doc }, sourceLang, targetLang)).content;
}

type ArticleStrings = {
  title?: string | null; subtitle?: string | null; excerpt?: string | null;
  seo_title?: string | null; seo_description?: string | null;
  content: Record<string, unknown>;
};

export async function translateArticleBatch<T extends ArticleStrings>(
  article: T, sourceLang: string, targetLang: string,
): Promise<T> {
  if (sourceLang === targetLang) return article;
  const clone = { ...article, content: JSON.parse(JSON.stringify(article.content)) } as T;
  const leaves: Array<{ original: string; set: (value: string) => void }> = [];
  function walk(node: TipTapNode) {
    if (["youtube", "image", "articleBanner"].includes(node.type)) return;
    if (node.type === "text" && node.text?.trim()) leaves.push({ original: node.text, set: (value) => { node.text = value; } });
    for (const c of node.content ?? []) walk(c);
  }
  for (const k of ["title", "subtitle", "excerpt", "seo_title", "seo_description"] as const) {
    const original = clone[k]; if (original?.trim()) leaves.push({ original, set: (value) => { clone[k] = value; } });
  }
  walk(clone.content as TipTapNode);
  const answers = await translateTexts(leaves.map((x) => x.original), langPairForTarget(targetLang, sourceLang));
  leaves.forEach((x, i) => x.set(answers[i]));
  return clone;
}
