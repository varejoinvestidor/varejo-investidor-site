import { ichimokuExampleValid } from "./ichimokuCandleModel";

export const ichimokuPilotSlug = "ichimoku-o-mercado-nao-e-uma-colecao-de-sinais-e-um-sistema-de-relacoes";
export const ichimokuBefore = "7. O Ichimoku dentro de uma arquitetura maior de trading";
const after = "6. Um exemplo prático de interpretação integrada";
export const decorativeIchimokuImages = new Set([
  "https://ztqezyntjvtjfrxfchaf.supabase.co/storage/v1/object/public/publisher-media/uploads/1795839116368-An__lise_Ichimoku_em_Estilo_Gravura.png",
  "https://ztqezyntjvtjfrxfchaf.supabase.co/storage/v1/object/public/publisher-media/uploads/1795839152425-An__lise_de_Mercado_em_Territ__rio_Montanhoso.png",
  "https://ztqezyntjvtjfrxfchaf.supabase.co/storage/v1/object/public/publisher-media/uploads/1795839232840-Animais_financeiros_analisam_tend__ncia_de_alta.png",
  "https://ztqezyntjvtjfrxfchaf.supabase.co/storage/v1/object/public/publisher-media/uploads/1795839271332-An__lise_Financeira_entre_Tempo_e_Nuvens.png",
  "https://ztqezyntjvtjfrxfchaf.supabase.co/storage/v1/object/public/publisher-media/uploads/1795839357794-Estrat__gia_Ichimoku_em_Equipe.png",
  "https://ztqezyntjvtjfrxfchaf.supabase.co/storage/v1/object/public/publisher-media/uploads/1795839396836-Arquitetura_de_Estrat__gias_de_Trading.png",
  "https://ztqezyntjvtjfrxfchaf.supabase.co/storage/v1/object/public/publisher-media/uploads/1795839479489-Estrat__gia_Financeira_em_Pe__as.png",
]);
type Node = { type?: string; text?: string; content?: Node[]; marks?: unknown[]; attrs?: Record<string, unknown> };
const tidy = (s: string) => s.normalize("NFC").replace(/\s+/gu, " ").trim();
function textOf(node: Node): string {
  return typeof node?.text === "string" ? node.text : Array.isArray(node?.content) ? node.content.map(textOf).join("") : "";
}
const blank = (x: unknown) => x === null || x === undefined || typeof x === "string" && !x.trim();
export function ichimokuArticlePilot(language: string, slug: string, doc: Record<string, unknown>, cover: string | null) {
  if (language !== "pt" || slug !== ichimokuPilotSlug || !ichimokuExampleValid ||
    doc.type !== "doc" || !Array.isArray(doc.content)) return null;
  const nodes: Node[] = doc.content;
  const heads = nodes.flatMap(node => node?.type === "heading" ? [tidy(textOf(node))] : []);
  if (heads.indexOf(after) < 0 || heads.indexOf(ichimokuBefore) <= heads.indexOf(after) ||
    heads.indexOf(ichimokuBefore) !== heads.lastIndexOf(ichimokuBefore)) return null;
  const keep = (node: Node) => {
    const a = node?.attrs;
    return node?.type !== "image" || !a || typeof a.src !== "string" || a.src === cover ||
      !decorativeIchimokuImages.has(a.src) || ![a.alt, a.title, a.caption, a.href, a.link, a.ariaLabel, a["aria-label"]].every(blank) ||
      Array.isArray(node.marks) && node.marks.length > 0 ||
      Array.isArray(node.content) && node.content.length > 0;
  };
  return { heading: ichimokuBefore, content: { ...doc, content: nodes.filter(keep) } };
}
