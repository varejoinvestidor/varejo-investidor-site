export const mfoSlug = "a-arquitetura-de-um-multi-family-office";
type Node = { type?: string; content?: Node[]; attrs?: Record<string, unknown>; marks?: unknown[]; text?: string };
export type ExampleKind = "mfo-layers" | "mfo-liquidity" | "mfo-shared-cost";
export type ExampleAnchor = { type: "heading" | "paragraph"; text: string; edge: "before" | "after" };
type Example = { kind: ExampleKind; anchor: ExampleAnchor };
type Trio = { examples: readonly [Example, Example, Example]; decorative: ReadonlySet<string> };
const catalog: Readonly<Partial<Record<string, Trio>>> = {
  [mfoSlug]: {
    examples: [
      {kind: "mfo-layers", anchor: {type:"heading", text:"3. O que os dados internacionais revelam?", edge:"before"}},
      {kind: "mfo-liquidity", anchor: {type:"paragraph", text:"É importante observar que reorganizações societárias, holdings, estruturas internacionais e estratégias sucessórias exigem análise jurídica e tributária individualizada. Não existe uma solução universal para todas as famílias.", edge:"after"}},
      {kind: "mfo-shared-cost", anchor: {type:"paragraph", text:"Um dos principais argumentos econômicos do modelo multifamiliar é o compartilhamento de infraestrutura.", edge:"after"}},
    ],
    decorative: new Set([
      "https://ztqezyntjvtjfrxfchaf.supabase.co/storage/v1/object/public/publisher-media/uploads/1795712544500-Alegoria_da_Riqueza_e_Governan__a.png",
      "https://ztqezyntjvtjfrxfchaf.supabase.co/storage/v1/object/public/publisher-media/uploads/1795713094544-Pir__mide_da_Prosperidade_Verde_e_Dourada.png",
      "https://ztqezyntjvtjfrxfchaf.supabase.co/storage/v1/object/public/publisher-media/uploads/1795712586801-An__lise_Financeira_em_Estilo_Gravura.png",
      "https://ztqezyntjvtjfrxfchaf.supabase.co/storage/v1/object/public/publisher-media/uploads/1795712628724-Legado_Dourado__Sucess__o_Entre_Gera____es.png",
      "https://ztqezyntjvtjfrxfchaf.supabase.co/storage/v1/object/public/publisher-media/uploads/1795712705839-Alian__a_Animal_da_Prosperidade.png",
      "https://ztqezyntjvtjfrxfchaf.supabase.co/storage/v1/object/public/publisher-media/uploads/1795712748893-Conselho_Dourado_da_Estrat__gia.png"
]),
  }
};

export const anchorText = (value: string) => value.normalize("NFC").replace(/\s+/gu, " ").trim();
const nodeText = (node: Node): string => typeof node?.text === "string" ? node.text
  : Array.isArray(node?.content) ? node.content.map(nodeText).join("") : "";
const blank = (v: unknown) => v == null || (typeof v === "string" && !v.trim());

/** Never suppress media if the full registered trio cannot be placed unambiguously. */
export function editorialTrio(language: string, slug: string, doc: Record<string, unknown>, cover: string | null) {
  if (language !== "pt" || !Object.prototype.hasOwnProperty.call(catalog, slug) || doc.type !== "doc" || !Array.isArray(doc.content)) return null;
  const spec = catalog[slug];
  if (!spec || new Set(spec.examples.map(e => e.kind)).size !== 3) return null;
  return resolveEditorialPlan(doc, cover, spec.examples, spec.decorative);
}

export function resolveEditorialPlan<T extends { anchor: ExampleAnchor }>(
  doc: Record<string, unknown>, cover: string | null, examples: readonly T[], decorative: ReadonlySet<string>,
  replacement?: { src: string; alt: string },
) {
  if (doc.type !== "doc" || !Array.isArray(doc.content) || examples.length !== 3) return null;
  const nodes: Node[] = doc.content;
  const anchors = examples.map(({anchor}) => nodes.flatMap((node, i) =>
    node?.type === anchor.type && anchorText(nodeText(node)) === anchor.text &&
    !(anchor.type === "paragraph" && nodeText(node).includes("\n\n")) ? [i] : []));
  if (anchors.some(indices => indices.length !== 1) ||
      anchors[0][0] >= anchors[1][0] || anchors[1][0] >= anchors[2][0]) return null;
  return {
    examples,
    content: {
      ...doc,
      content: nodes.filter(node => {
        const a = node?.attrs;
        if (node?.type !== "image" || !a || typeof a.src !== "string" || a.src === cover ||
            Boolean(node.marks?.length || node.content?.length) ||
            ![a.title, a.caption, a.href, a.link, a.ariaLabel, a["aria-label"]].every(blank)) return true;
        if (replacement && a.src === replacement.src && a.alt === replacement.alt) return false;
        return !(decorative.has(a.src) && blank(a.alt));
      })
    }
  };
}
