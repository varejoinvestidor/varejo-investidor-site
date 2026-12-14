// Pure bridge for local text-node translators. Markup always comes from the target draft.
export const OFFLINE_FIELDS = ["title", "subtitle", "excerpt", "seo_title", "seo_description"] as const;
export type OfflineFields = {
  [K in typeof OFFLINE_FIELDS[number]]: string | null;
} & { content: Record<string, unknown> };
type Node = { type?: string; text?: string; content?: Node[] };
export type OfflineNode = { id: string; text: string };
export type OfflineStamp = {
  draftId: string; draftLanguage: string; draftHash: string;
  sourceId: string; sourceLanguage: string; sourceHash: string;
};

function bodyShape(doc: OfflineFields["content"]) {
  function shape(node: Node): unknown {
    return [node.type ?? null, (node.content ?? []).map(shape)];
  }
  return JSON.stringify(shape(doc as Node));
}

function editable(fields: OfflineFields) {
  const output: Array<OfflineNode & { put: (text: string) => void }> = [];
  function walk(node: Node, path: string) {
    if (["image", "youtube", "articleBanner"].includes(node.type ?? "")) return;
    if (node.type === "text" && typeof node.text === "string") {
      output.push({ id: path, text: node.text, put: text => { node.text = text; } });
    }
    for (const [i, child] of (node.content ?? []).entries()) walk(child, path + "." + i);
  }
  for (const field of OFFLINE_FIELDS) {
    output.push({ id: field, text: fields[field] ?? "", put: text => { fields[field] = text; } });
  }
  walk(fields.content as Node, "content");
  return output;
}

export function exportOfflineNodes(source: OfflineFields, draft: OfflineFields): OfflineNode[] {
  if (bodyShape(source.content) !== bodyShape(draft.content)) {
    throw new Error("A estrutura do rascunho é diferente da versão de origem. Preserve a edição existente e traduza manualmente.");
  }
  const from = editable(source);
  const to = new Map(editable(draft).map(({ id, text }) => [id, text]));
  if (from.some(({ id, text }) => id.startsWith("content.") && to.get(id)?.trim() !== text.trim())) {
    throw new Error("O texto do rascunho já difere do original. Preserve a edição existente e traduza manualmente.");
  }
  return from.filter(node => node.text.trim()).map(({ id, text }) => ({ id, text }));
}

function protectedTokens(text: string) {
  // Exact separators, signs, units and any literal URLs must stay intact per text node.
  return (text.match(/(?:https?:\/\/|www\.|mailto:)[^\s]+|[\p{L}]*\p{Sc}|\b(?:USD|BRL|EUR|GBP|JPY|CHF|INR|BTC|ETH|XAU|PLN)\b|[+−-]?\p{N}+(?:[.,:/]\p{N}+)*(?:\s?%)?/gu) ?? [])
    .map(x => x.replace(/\s+/g, "")).join("\u0000");
}

export function applyOfflineNodes(source: OfflineFields, draft: OfflineFields, entries: unknown, targetLanguage?: string): OfflineFields {
  const required = exportOfflineNodes(source, draft);
  if (!Array.isArray(entries) || entries.length !== required.length) throw new Error("O arquivo está incompleto ou contém trechos extras.");
  const clone = structuredClone(draft);
  const target = new Map(editable(clone).map(x => [x.id, x]));
  const requested = new Map(required.map(x => [x.id, x.text]));
  const seen = new Set<string>();
  const nativeScript: Partial<Record<string, RegExp>> = {
    fa: /\p{Script=Arabic}/u, ar: /\p{Script=Arabic}/u, ur: /\p{Script=Arabic}/u,
    ru: /\p{Script=Cyrillic}/u, th: /\p{Script=Thai}/u, hi: /\p{Script=Devanagari}/u,
    bn: /\p{Script=Bengali}/u, he: /\p{Script=Hebrew}/u, ko: /\p{Script=Hangul}/u,
    ja: /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u, zh: /\p{Script=Han}/u,
  };
  let prose = 0;
  let unchanged = 0;
  let localized = 0;
  for (const entry of entries) {
    if (!entry || typeof entry.id !== "string" || typeof entry.text !== "string" || !entry.text.trim()
      || seen.has(entry.id) || !requested.has(entry.id) || !target.has(entry.id)) {
      throw new Error("Há um trecho ausente, repetido ou não reconhecido no arquivo.");
    }
    const original = requested.get(entry.id)!;
    if ((entry.status !== undefined && entry.status !== "ready" && entry.status !== "unchanged")
      || entry.text.length > original.length * 5 + 100
      || entry.source !== original || protectedTokens(original) !== protectedTokens(entry.text)) {
      throw new Error("Revise os valores, moedas e links do trecho " + entry.id + " antes de importar.");
    }
    if (original.trim().length >= 28 && /\p{L}.*\s+.*\p{L}/u.test(original.trim())) {
      prose++;
      if (entry.text.trim() === original.trim()) unchanged++;
      if (targetLanguage && nativeScript[targetLanguage]?.test(entry.text)) localized++;
    }
    const spacing = /^\s*/.exec(original)?.[0] ?? "";
    const trailing = /\s*$/.exec(original)?.[0] ?? "";
    target.get(entry.id)!.put(spacing + entry.text.trim() + trailing);
    seen.add(entry.id);
  }
  if (targetLanguage && prose && (unchanged / prose >= 0.5 ||
      (nativeScript[targetLanguage] && localized / prose < 0.5))) {
    throw new Error("A maior parte do texto não está no idioma de destino. O rascunho não foi alterado.");
  }
  return clone;
}
