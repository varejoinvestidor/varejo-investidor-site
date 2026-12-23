import { isSupportedLocale } from "../../i18n/locales";
import { slugifyTitle } from "../articles/slug";
import { estimateReadingTimeMinutes } from "../public/tiptapPlainText";

export const MAX_EXAMPLE_PATCH_BYTES = 160_000;
export const MAX_EXAMPLE_PATCH_ITEMS = 5;
export const EXAMPLE_CURRENCY = {
  pt: "BRL", en: "USD", es: "EUR", fr: "EUR", de: "EUR", it: "EUR", ar: "SAR",
  fa: "IRR", hi: "INR", ur: "PKR", bn: "BDT", tr: "TRY", ru: "RUB", id: "IDR",
  vi: "VND", th: "THB", tl: "PHP", zh: "CNY", ja: "JPY", ko: "KRW", pl: "PLN",
  he: "ILS", uk: "UAH", ms: "MYR",
} as const;

type JsonObject = Record<string, unknown>;
type Edit = { path: number[]; before: string; after: string };
export type ExamplePatch = {
  id: string; locale: keyof typeof EXAMPLE_CURRENCY; slug: string;
  currency: string; pathSpace: "published" | "non-banner"; edits: Edit[];
};
export type ExampleRow = {
  id: string; language: string; slug: string; status: string; translation_group_id: string | null;
  updated_at: string; published_at: string | null; cover_image: string | null;
  content: JsonObject; title: string; author_id: string | null;
};

const root = (x: unknown): JsonObject => x && typeof x === "object" && !Array.isArray(x) ? x as JsonObject : {};
const text = (x: unknown): x is string => typeof x === "string" && x.trim().length > 0 && x.length <= 4_000;
export const isExampleCorrectionId = (x: unknown): x is string =>
  typeof x === "string" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(x);

// For future editorial preflight: declare provenance per example, not per article.
export function exampleCurrencyWarning(locale: keyof typeof EXAMPLE_CURRENCY, example: {
  kind: "hypothetical" | "sourced"; currency: string;
}) {
  return example.kind === "hypothetical" && example.currency !== EXAMPLE_CURRENCY[locale]
    ? `Exemplo hipotético: esperado ${EXAMPLE_CURRENCY[locale]}; recebido ${example.currency}.` : null;
}

export function parseExampleCorrectionManifest(raw: string): ExamplePatch[] {
  if (typeof raw !== "string" || new TextEncoder().encode(raw).length > MAX_EXAMPLE_PATCH_BYTES) throw Error("Pacote acima de 160 KB.");
  const manifest = root(JSON.parse(raw));
  if (manifest.version !== 1 || manifest.scope !== "hypothetical-currency-only" || !Array.isArray(manifest.items) ||
      !manifest.items.length || manifest.items.length > MAX_EXAMPLE_PATCH_ITEMS) throw Error("Informe de 1 a 5 correções hipotéticas de moeda na versão 1.");
  const ids = new Set<string>();
  const locales = new Set<string>();
  return manifest.items.map((rawItem): ExamplePatch => {
    const { id, locale, slug, currency, pathSpace, edits } = root(rawItem);
    if (!isExampleCorrectionId(id) || ids.has(id) || typeof locale !== "string" || !isSupportedLocale(locale) ||
        !Object.hasOwn(EXAMPLE_CURRENCY, locale) || locales.has(locale) ||
        typeof slug !== "string" || !slug || slug.length > 220 || slugifyTitle(slug) !== slug ||
        currency !== EXAMPLE_CURRENCY[locale as keyof typeof EXAMPLE_CURRENCY] ||
        (pathSpace !== "published" && pathSpace !== "non-banner") || !Array.isArray(edits) || !edits.length || edits.length > 80)
      throw Error("ID, idioma, slug, moeda, caminhos ou quantidade de correções inválidos.");
    ids.add(id); locales.add(locale);
    const coordinates = new Set<string>();
    const normalized = edits.map(rawEdit => {
      const { path, before, after } = root(rawEdit);
      if (!Array.isArray(path) || path.length < 2 || path.length > 8 ||
          path.some(n => typeof n !== "number" || !Number.isInteger(n) || n < 0 || n > 2000) ||
          !text(before) || !text(after) || before === after || /[<>\x00-\x08\x0B-\x1F\x7F]|https?:\/\//u.test(after) ||
          JSON.stringify(before.match(/[\p{Nd}.,]+\s*[%٪]/gu)) !== JSON.stringify(after.match(/[\p{Nd}.,]+\s*[%٪]/gu)))
        throw Error("Cada trecho exige coordenada válida, versão anterior e nova, sem HTML/link ou mudança de percentuais.");
      const k = path.join(".");
      if (coordinates.has(k)) throw Error("O pacote contém um trecho duplicado.");
      coordinates.add(k);
      return { path: path as number[], before, after };
    });
    return { id, locale: locale as keyof typeof EXAMPLE_CURRENCY, slug, currency: currency as string, pathSpace, edits: normalized };
  });
}

const allowedAncestors = new Set(["paragraph", "heading", "table", "tableRow", "tableHeader", "tableCell", "orderedList", "bulletList", "listItem", "blockquote"]);
const isInlineBanner = (n: unknown) => root(n).type === "publisherInlineBanner";

export function planExamplePatch(row: ExampleRow, sourceGroup: string, item: ExamplePatch) {
  if (row.id !== item.id || row.language !== item.locale || row.slug !== item.slug ||
      row.translation_group_id !== sourceGroup || row.status !== "published" || !row.published_at ||
      !row.updated_at || !row.cover_image) throw Error("A versão publicada não corresponde ao ID, idioma, slug ou grupo do original.");
  const doc = structuredClone(row.content);
  if (doc.type !== "doc" || !Array.isArray(doc.content)) throw Error("Conteúdo publicado sem documento TipTap.");
  const top = doc.content;
  if (top.filter(n => root(n).type === "table").length !== 3) throw Error("O artigo não tem as três tabelas previstas.");
  if (!top.some(isInlineBanner)) throw Error("Banner incorporado não encontrado; conferir esta edição, sem alterar o conteúdo.");
  const final = root(top.at(-1));
  const linksOf = (node: JsonObject) => Array.isArray(node.content) ? node.content.flatMap(n => {
    const marks = root(n).marks;
    return Array.isArray(marks) ? marks.flatMap(mark => root(mark).type === "link" ? [root(root(mark).attrs).href] : []) : [];
  }) : [];
  if (final.type !== "paragraph" || !linksOf(final).some(href => typeof href === "string" && href.startsWith("https://")))
    throw Error("O CTA final não foi reconhecido; esta edição exige revisão manual.");
  // The draft importer inserts an inline banner and an immediately adjacent
  // promotional paragraph with the same destination. Neither is editorial.
  const protectedTop = new Set<number>();
  for (const [i, n] of top.entries()) {
    if (!isInlineBanner(n)) continue;
    protectedTop.add(i);
    const href = root(root(root(n).attrs).data).href;
    const following = root(top[i + 1]);
    if (i + 1 < top.length - 1 && typeof href === "string" && following.type === "paragraph" &&
        linksOf(following).includes(href)) protectedTop.add(i + 1);
  }
  const nonBannerTop = top.map((_, i) => i).filter(i => !protectedTop.has(i));
  const edits = item.edits.map(edit => {
    const [first, ...rest] = edit.path;
    const topIndex = item.pathSpace === "published" ? first : nonBannerTop[first];
    if (topIndex === undefined || topIndex >= top.length - 1 || protectedTop.has(topIndex)) throw Error("O CTA final ou caminho inexistente não pode ser alterado.");
    let node = root(top[topIndex]);
    for (const index of rest) {
      if (!allowedAncestors.has(String(node.type)) || !Array.isArray(node.content)) throw Error("A rota atravessa mídia, banner ou trecho protegido.");
      node = root(node.content[index]);
    }
    if (node.type !== "text" || typeof node.text !== "string" ||
        (Array.isArray(node.marks) && node.marks.some(mark => root(mark).type === "link")))
      throw Error("A alteração não aponta para texto simples sem link.");
    if (node.text !== edit.before && node.text !== edit.after) throw Error("O trecho publicado diverge do pacote; obtenha uma nova prévia.");
    return { node, edit, applied: node.text === edit.after };
  });
  const alreadyApplied = edits.every(entry => entry.applied);
  if (!alreadyApplied && edits.some(entry => entry.applied)) throw Error("O artigo tem alterações parciais; concilie antes de continuar.");
  if (!alreadyApplied) for (const { node, edit } of edits) node.text = edit.after;
  const minutes = estimateReadingTimeMinutes({ ...doc, content: top.slice(0, -1).filter((_, i) => !protectedTop.has(i)) }, item.locale);
  if (minutes < 9) throw Error("A edição precisa manter ao menos 9 min de leitura no idioma.");
  return { state: alreadyApplied ? "already_applied" as const : "ready" as const, doc, minutes, edits: item.edits };
}
