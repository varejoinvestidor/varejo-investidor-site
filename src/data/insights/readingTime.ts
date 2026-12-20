import { readingMinutesForText } from "../../lib/readingTime";
import type { InsightArticleRecord } from "./types";

export function estimateReadingTimeMinutes(parts: string[], locale: string): string {
  const minutes = readingMinutesForText(parts.join(" "), locale, 210);
  if (locale === "pt") return `${minutes} min de leitura`;
  if (locale === "es") return `${minutes} min de lectura`;
  return `${minutes} min read`;
}

export function collectArticlePlainText(article: {
  introduction: string;
  blocks: { type: string; text?: string; items?: string[] }[];
  content?: string[];
}): string[] {
  const fromBlocks = article.blocks.flatMap((block) => {
    if (block.type === "paragraph" || block.type === "quote" || block.type === "heading") {
      return block.text ? [block.text] : [];
    }
    if (block.type === "list" && block.items) return block.items;
    if (block.type === "persona" && "text" in block) return [(block as { text: string }).text];
    return [];
  });
  return [article.introduction, ...(article.content ?? []), ...fromBlocks];
}

/** The structured archive body takes precedence over the legacy paragraph fallback. */
export function collectArchiveReadingText(article: InsightArticleRecord): string[] {
  if (!article.blocks.length) return [article.introduction];
  return [article.introduction, ...article.blocks.flatMap((block) => {
    switch (block.type) {
      case "table": return [block.caption ?? "", ...block.headers, ...block.rows.flat()];
      case "figure": return block.caption ? [block.caption] : [];
      case "scene": return [block.title, block.summary, ...block.states.flatMap((state) =>
        [state.label, state.description, ...state.items.flatMap((item) => [item.label, item.value])])];
      case "persona": return [block.title, block.text];
      case "list": return block.items;
      default: return [block.text];
    }
  })];
}
