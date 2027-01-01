import { isSupportedLocale } from "../../i18n/locales";
import { blocksFromPublisher } from "../public/readerPayload";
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
  readerEdits?: { index: number; before: JsonObject; after: JsonObject }[];
  excerptEdit?: { before: string; after: string };
  revision?: { title: string; publishedAt: string; updatedAt: string };
  legacyStructure?: { tableCount: number; finalBlock: "table" | "paragraph" | "editorial-paragraph" };
};
export type ExampleRow = {
  id: string; language: string; slug: string; status: string; translation_group_id: string | null;
  updated_at: string; published_at: string | null; cover_image: string | null;
  content: JsonObject; title: string; author_id: string | null; excerpt?: string | null;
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
  if (![1, 2].includes(Number(manifest.version)) || manifest.scope !== "hypothetical-currency-only" || !Array.isArray(manifest.items) ||
      !manifest.items.length || manifest.items.length > MAX_EXAMPLE_PATCH_ITEMS) throw Error("Informe de 1 a 5 correções hipotéticas de moeda na versão 1.");
  const v2 = manifest.version === 2;
  const ids = new Set<string>();
  const locales = new Set<string>();
  return manifest.items.map((rawItem): ExamplePatch => {
    const { id, locale, slug, currency, pathSpace, edits, readerEdits, excerptEdit, revision, legacyStructure } = root(rawItem);
    if (!isExampleCorrectionId(id) || ids.has(id) || typeof locale !== "string" || !isSupportedLocale(locale) ||
        !Object.hasOwn(EXAMPLE_CURRENCY, locale) || locales.has(locale) ||
        typeof slug !== "string" || !slug || slug.length > 220 || slugifyTitle(slug) !== slug ||
        currency !== EXAMPLE_CURRENCY[locale as keyof typeof EXAMPLE_CURRENCY] ||
        (!v2 && ((pathSpace !== "published" && pathSpace !== "non-banner") || !Array.isArray(edits) || !edits.length || edits.length > 80)))
      throw Error("ID, idioma, slug, moeda, caminhos ou quantidade de correções inválidos.");
    if (!v2 && legacyStructure !== undefined) throw Error("Estrutura histórica requer manifesto versão 2 com revisão exata.");
    ids.add(id); locales.add(locale);
    if (v2) {
      const r = root(revision);
      if (!text(r.title) || typeof r.publishedAt !== "string" || typeof r.updatedAt !== "string" ||
          !Number.isFinite(Date.parse(r.publishedAt)) || !Number.isFinite(Date.parse(r.updatedAt)) ||
          !Array.isArray(readerEdits) || !readerEdits.length || readerEdits.length > 40)
        throw Error("Revisão e blocos do leitor obrigatórios.");
      const indices = new Set<number>();
      const blocks = readerEdits.map(value => {
        const { index, before, after } = root(value); const b = root(before), a = root(after);
        if (typeof index !== "number" || !Number.isInteger(index) || index < 0 || index >= 180 || indices.has(index) ||
            !["paragraph", "table"].includes(String(b.type)) || b.type !== a.type || same(b, a))
          throw Error("Bloco do leitor inválido ou duplicado.");
        indices.add(index);
        return { index, before: b, after: a };
      });
      const legacy = root(legacyStructure);
      if (legacyStructure !== undefined && (typeof legacy.tableCount !== "number" ||
          !Number.isInteger(legacy.tableCount) || legacy.tableCount < 3 || legacy.tableCount > 7 ||
          (legacy.finalBlock !== "table" && legacy.finalBlock !== "paragraph" && legacy.finalBlock !== "editorial-paragraph") ||
          Object.keys(legacy).length !== 2)) throw Error("Estrutura histórica inválida.");
      const ex = root(excerptEdit);
      if (excerptEdit !== undefined && (!text(ex.before) || !text(ex.after) || ex.before === ex.after || !safeReplacement(ex.before, ex.after)))
        throw Error("Resumo hipotético inválido.");
      return { id, locale: locale as ExamplePatch["locale"], slug, currency: currency as string,
        pathSpace: "published", edits: [], readerEdits: blocks,
        revision: {title:r.title,publishedAt:r.publishedAt,updatedAt:r.updatedAt},
        ...(legacyStructure !== undefined ? {legacyStructure:{tableCount:legacy.tableCount as number,finalBlock:legacy.finalBlock as "table"|"paragraph"|"editorial-paragraph"}} : {}),
        ...(excerptEdit !== undefined ? {excerptEdit:{before:ex.before as string,after:ex.after as string}} : {}) };
    }
    const coordinates = new Set<string>();
    const normalized = (edits as unknown[]).map(rawEdit => {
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
    return { id, locale: locale as keyof typeof EXAMPLE_CURRENCY, slug, currency: currency as string, pathSpace: pathSpace as ExamplePatch["pathSpace"], edits: normalized };
  });
}

function canonical(x: unknown): unknown {
  if (Array.isArray(x)) return x.map(canonical);
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).sort(([a],[b]) => a.localeCompare(b)).map(([k,v])=>[k,canonical(v)]));
  return x;
}
const same = (a: unknown, b: unknown) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
const safeReplacement = (b: string, a: string) => text(b) && text(a) &&
  !/[<>\x00-\x08\x0B-\x1F\x7F]|https?:\/\//u.test(a) &&
  same(b.match(/[\p{Nd}.,]+\s*[%٪]/gu), a.match(/[\p{Nd}.,]+\s*[%٪]/gu));
const origin = "https://www.varejoinvestidor.com";
function resolveReaderEdits(row: ExampleRow, item: ExamplePatch): Edit[] {
  const nodes = row.content.content as unknown[];
  if (!Array.isArray(nodes)) throw Error("Documento inválido.");
  const flattened = nodes.flatMap((n,i) => blocksFromPublisher({type:"doc",content:[n]},origin).map(block=>({i,block})));
  const output: Edit[] = [];
  function add(node: unknown, path: number[], before: unknown, after: unknown, applied: boolean) {
    if (before === after) return;
    if (typeof before !== "string" || typeof after !== "string" || !safeReplacement(before,after)) throw Error("Texto ou percentual inválido.");
    const leaf = root(node);
    if (leaf.type !== "text" || leaf.text !== (applied?after:before) ||
        (Array.isArray(leaf.marks) && leaf.marks.some(m=>root(m).type==="link"))) throw Error("Trecho nativo não corresponde ao leitor ou inclui link.");
    output.push({path,before,after});
  }
  for (const op of item.readerEdits ?? []) {
    // Match exact content rather than relying on offsets affected by invisible banners.
    const matches=flattened.filter(v=>same(v.block,op.before)||same(v.block,op.after));
    if (matches.length!==1) throw Error("Não foi possível identificar um único bloco publicado.");
    const {i,block}=matches[0], node=root(nodes[i]), applied=same(block,op.after);
    const before=op.before, after=op.after;
    if (before.type==="paragraph") {
      const b=before.runs,a=after.runs,c=node.content;
      if (!Array.isArray(b)||!Array.isArray(a)||!Array.isArray(c)||b.length!==a.length||b.length!==c.length||node.type!=="paragraph") throw Error("Estrutura do parágrafo mudou.");
      for (let k=0;k<b.length;k++) {
        const br=root(b[k]),ar=root(a[k]);
        const {text:bt,...bm}=br, {text:at,...am}=ar;
        if (!same(bm,am)) throw Error("Marcas do parágrafo mudaram.");
        add(c[k],[i,k],bt,at,applied);
      }
    } else {
      if (node.type!=="table"||!Array.isArray(node.content)||!Array.isArray(before.headers)||!Array.isArray(after.headers)||!Array.isArray(before.rows)||!Array.isArray(after.rows)) throw Error("Tabela inválida.");
      const b=[...(before.headers.length?[before.headers]:[]),...before.rows], a=[...(after.headers.length?[after.headers]:[]),...after.rows];
      if (before.headers.length!==after.headers.length||b.length!==a.length||b.length!==node.content.length) throw Error("Estrutura da tabela mudou.");
      for (let j=0;j<b.length;j++) {
        const cells=root(node.content[j]).content;
        if (!Array.isArray(b[j])||!Array.isArray(a[j])||!Array.isArray(cells)||b[j].length!==a[j].length||b[j].length!==cells.length) throw Error("Células divergentes.");
        for (let k=0;k<cells.length;k++) {
          if (b[j][k]===a[j][k]) continue;
          const ps=root(cells[k]).content, leaves=Array.isArray(ps)&&ps.length===1?root(ps[0]).content:null;
          if (!Array.isArray(leaves)||leaves.length!==1) throw Error("Célula com estrutura complexa.");
          add(leaves[0],[i,j,k,0,0],b[j][k],a[j][k],applied);
        }
      }
    }
  }
  if (!output.length||output.length>80||new Set(output.map(e=>e.path.join("."))).size!==output.length) throw Error("Trechos vazios, duplicados ou excessivos.");
  return output;
}

const allowedAncestors = new Set(["paragraph", "heading", "table", "tableRow", "tableHeader", "tableCell", "orderedList", "bulletList", "listItem", "blockquote"]);
const isInlineBanner = (n: unknown) => root(n).type === "publisherInlineBanner";

export function planExamplePatch(row: ExampleRow, sourceGroup: string, item: ExamplePatch) {
  if (row.id !== item.id || row.language !== item.locale || row.slug !== item.slug ||
      row.translation_group_id !== sourceGroup || row.status !== "published" || !row.published_at ||
      !row.updated_at || !row.cover_image) throw Error("A versão publicada não corresponde ao ID, idioma, slug ou grupo do original.");
  if (item.revision && (row.title !== item.revision.title ||
      Date.parse(row.published_at) !== Date.parse(item.revision.publishedAt))) throw Error("Título ou data original divergente.");
  const sourceItem = item;
  if (item.readerEdits) item = {...item, edits:resolveReaderEdits(row,item)};
  const doc = structuredClone(row.content);
  if (doc.type !== "doc" || !Array.isArray(doc.content)) throw Error("Conteúdo publicado sem documento TipTap.");
  const top = doc.content;
  const tableCount = top.filter(n => root(n).type === "table").length;
  const legacy = sourceItem.legacyStructure;
  // Historical localized articles can have an editorial table at the end or
  // more tables than the current template. Only the revision-bound reader
  // patches may opt in, with the exact observed structure; this never adds,
  // removes or reorders native blocks and does not permit editing any link.
  if (legacy) {
    const ending = root(top.at(-1));
    const editorialEnding = legacy.finalBlock === "editorial-paragraph";
    const nativeEndingType = editorialEnding ? "paragraph" : legacy.finalBlock;
    const singlePlainText = Array.isArray(ending.content) && ending.content.length === 1 &&
      root(ending.content[0]).type === "text" && typeof root(ending.content[0]).text === "string" &&
      (!Array.isArray(root(ending.content[0]).marks) || (root(ending.content[0]).marks as unknown[]).length === 0);
    if (!sourceItem.readerEdits || !sourceItem.revision ||
        !Number.isInteger(legacy.tableCount) || legacy.tableCount < 3 || legacy.tableCount > 7 ||
        tableCount !== legacy.tableCount ||
        !["table", "paragraph", "editorial-paragraph"].includes(legacy.finalBlock) ||
        ending.type !== nativeEndingType || (editorialEnding && !singlePlainText))
      throw Error("A estrutura histórica não corresponde à revisão conferida.");
  } else if (tableCount !== 3) throw Error("O artigo não tem as três tabelas previstas.");
  const historicalFinalParagraph = legacy?.finalBlock === "editorial-paragraph";
  const historicalFinalEditorial = legacy?.finalBlock === "table" || historicalFinalParagraph;
  if (!sourceItem.readerEdits && !top.some(isInlineBanner)) throw Error("Banner incorporado não encontrado; conferir esta edição, sem alterar o conteúdo.");
  const final = root(top.at(-1));
  const linksOf = (node: JsonObject) => Array.isArray(node.content) ? node.content.flatMap(n => {
    const marks = root(n).marks;
    return Array.isArray(marks) ? marks.flatMap(mark => root(mark).type === "link" ? [root(root(mark).attrs).href] : []) : [];
  }) : [];
  if (!sourceItem.readerEdits && (final.type !== "paragraph" || !linksOf(final).some(href => typeof href === "string" && href.startsWith("https://"))))
    throw Error("O CTA final não foi reconhecido; esta edição exige revisão manual.");
  // The draft importer inserts an inline banner and an immediately adjacent
  // promotional paragraph with the same destination. Neither is editorial.
  // Older editions may use a separately rendered CTA or lack inline banners.
  // Reader-anchor mode cannot alter any link or banner, or the last block
  // unless the revision-bound legacy manifest identifies an editorial ending.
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
    if (topIndex === undefined || topIndex >= top.length || (topIndex === top.length - 1 && !historicalFinalEditorial) || protectedTop.has(topIndex)) throw Error("O CTA final ou caminho inexistente não pode ser alterado.");
    let node = root(top[topIndex]);
    for (const index of rest) {
      if (!allowedAncestors.has(String(node.type)) || !Array.isArray(node.content)) throw Error("A rota atravessa mídia, banner ou trecho protegido.");
      node = root(node.content[index]);
    }
    if (node.type !== "text" || typeof node.text !== "string" ||
        (Array.isArray(node.marks) && node.marks.some(mark => root(mark).type === "link")))
      throw Error("A alteração não aponta para texto simples sem link.");
    if (historicalFinalParagraph && topIndex === top.length - 1) {
      // A plain editorial ending needs an exact anchor and may only replace
      // a BRL prefix with the declared local currency, preserving all amounts,
      // punctuation and surrounding words. This is not a CTA editing route.
      const explicitHypothetical = (item.locale === "en" && edit.before.startsWith("In a hypothetical case,")) ||
        (item.locale === "de" && edit.before.startsWith("Ein fiktiver Haushalt "));
      const before = edit.before.replace(/(?:R\$|BRL)\s*(?=\d)/gu, "@");
      const after = edit.after.replace(new RegExp(item.currency + "\\s*(?=\\d)", "gu"), "@");
      if (!explicitHypothetical || before === edit.before || after === edit.after || before !== after)
        throw Error("O parágrafo final editorial só permite trocar o prefixo de moeda em valores idênticos.");
    }
    if (node.text !== edit.before && node.text !== edit.after) throw Error("O trecho publicado diverge do pacote; obtenha uma nova prévia.");
    return { node, edit, applied: node.text === edit.after };
  });
  const excerpt = sourceItem.excerptEdit;
  if (excerpt && row.excerpt!==excerpt.before && row.excerpt!==excerpt.after) throw Error("Resumo original divergente.");
  const alreadyApplied = edits.every(entry => entry.applied) && (!excerpt || row.excerpt===excerpt.after);
  if (sourceItem.revision && !alreadyApplied && Date.parse(row.updated_at)!==Date.parse(sourceItem.revision.updatedAt)) throw Error("Revisão publicada mudou.");
  if (!alreadyApplied && excerpt && row.excerpt===excerpt.after) throw Error("Versão parcialmente corrigida.");
  if (!alreadyApplied && edits.some(entry => entry.applied)) throw Error("O artigo tem alterações parciais; concilie antes de continuar.");
  if (!alreadyApplied) for (const { node, edit } of edits) node.text = edit.after;
  const minutes = estimateReadingTimeMinutes({ ...doc, content: (historicalFinalEditorial ? top : top.slice(0, -1)).filter((_, i) => !protectedTop.has(i)) }, item.locale);
  if (minutes < 9) throw Error("A edição precisa manter ao menos 9 min de leitura no idioma.");
  if (sourceItem.readerEdits) {
    const blocks=blocksFromPublisher(doc,origin);
    for (const op of sourceItem.readerEdits) if (blocks.filter(b=>same(b,op.after)).length!==1) throw Error("A projeção final diverge do bloco aprovado.");
  }
  return { state: alreadyApplied ? "already_applied" as const : "ready" as const, doc, minutes,
    excerpt: excerpt?.after, edits: [...item.edits,...(excerpt?[{path:[-1],...excerpt}]:[])] };
}
