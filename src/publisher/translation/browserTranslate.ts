type LocalTranslator = {
  translate(text: string, options?: { signal?: AbortSignal }): Promise<string>;
  destroy(): void;
};

type TranslatorOptions = {
  sourceLanguage: string;
  targetLanguage: string;
  signal?: AbortSignal;
  monitor?: (monitor: EventTarget) => void;
};

type LocalTranslationApi = { create(options: TranslatorOptions): Promise<LocalTranslator> };

export function getLocalTranslationApi(): LocalTranslationApi | undefined {
  return (globalThis as typeof globalThis & { Translator?: LocalTranslationApi }).Translator;
}

type TextNode = { type: string; text?: string; content?: TextNode[]; attrs?: Record<string, unknown> };
type TranslationDocument = {
  title: string; subtitle: string; excerpt: string;
  seo_title: string | null; seo_description: string | null;
  content: Record<string, unknown>;
};

export async function translateDraftLocally<T extends TranslationDocument>(
  draft: T, translator: LocalTranslator, { signal, progress }: { signal?: AbortSignal; progress?: (completed: number, total: number) => void } = {},
): Promise<T> {
  const copy = structuredClone(draft);
  const refs: { input: string; set: (str: string) => void }[] = [];
  function append(input: string | null | undefined, set: (value: string) => void) {
    if (input && /\p{L}/u.test(input.replace(/https?:\/\/\S+|\b[A-Z]{3}\/[A-Z]{3}\b/gu, ""))) refs.push({ input, set });
  }
  function walk(node: TextNode) {
    if (node.type === "articleBanner" || node.type === "youtube") return;
    if (node.type === "text") append(node.text, (value) => {node.text = value;});
    if (node.type === "image" && node.attrs) {
      const attrs = node.attrs;
      for (const field of ["alt", "title"]) if (typeof attrs[field] === "string") append(attrs[field] as string, (value) => {attrs[field] = value;});
    }
    for (const child of node.content ?? []) walk(child);
  }
  for (const field of ["title", "subtitle", "excerpt", "seo_title", "seo_description"] as const) {
    append(copy[field], (value) => {copy[field] = value;});
  }
  walk(copy.content as TextNode);
  const inputs = [...new Set(refs.map(({ input }) => input.trim()))];
  const answers = new Map<string, string>();
  let meaningful = 0, unchanged = 0;
  for (const [index, input] of inputs.entries()) {
    signal?.throwIfAborted();
    const chunks = input.match(/[\s\S]{1,1400}(?:\s|$)|[\s\S]{1,1400}/gu) ?? [];
    const pieces: string[] = [];
    for (const chunk of chunks) {
      const translated = await translator.translate(chunk.trim(), { signal });
      if (!translated.trim()) throw new Error("A tradução devolveu um trecho vazio. O rascunho não foi modificado.");
      pieces.push(translated.trim());
    }
    const text = pieces.join(" ");
    answers.set(input, text);
    if (input.length >= 35 && /\s/.test(input)) {
      meaningful++;
      if (input === text) unchanged++;
    }
    if (index % 5 === 0 || index + 1 === inputs.length) progress?.(index + 1, inputs.length);
  }
  if (!meaningful || unchanged / meaningful >= .5) throw new Error("Não consegui confirmar que o texto saiu no idioma de destino. O rascunho não foi modificado.");
  refs.forEach(({input, set}) => set(input.replace(input.trim(), () => answers.get(input.trim()) ?? input.trim())));
  return copy;
}
