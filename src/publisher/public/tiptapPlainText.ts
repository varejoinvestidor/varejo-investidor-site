import { readingMinutesForText } from "../../lib/readingTime";

type TipTapNode = {
  type?: string;
  text?: string;
  content?: TipTapNode[];
};

export function collectTipTapPlainText(doc: Record<string, unknown>): string[] {
  const root = doc as TipTapNode;
  const chunks: string[] = [];

  function walk(node: TipTapNode) {
    if (node.text) chunks.push(node.text);
    node.content?.forEach(walk);
  }

  walk(root);
  return chunks;
}

export function estimateReadingTimeMinutes(doc: Record<string, unknown>, locale = "pt") {
  return readingMinutesForText(collectTipTapPlainText(doc).join(" "), locale);
}
