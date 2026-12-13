import { anchorText, resolveEditorialPlan } from "./editorialTrio";
import { ichimokuExampleValid } from "./ichimokuCandleModel";

export const ichimokuPilotSlug = "ichimoku-o-mercado-nao-e-uma-colecao-de-sinais-e-um-sistema-de-relacoes";
export const ichimokuBefore = "7. O Ichimoku dentro de uma arquitetura maior de trading";
const cloud = "3. A nuvem representa um território de mercado";
const lines = "4. A relação entre movimento recente e equilíbrio estrutural";
const time = "5. O tempo também participa da análise";
const caseHeading = "6. Um exemplo prático de interpretação integrada";
const sectionOrder = [cloud, lines, time, caseHeading, ichimokuBefore];
const examples = [
  {kind:"nuvem",anchor:{type:"heading",text:lines,edge:"before"}},
  {kind:"linhas",anchor:{type:"heading",text:time,edge:"before"}},
  {kind:"candles",anchor:{type:"heading",text:ichimokuBefore,edge:"before"}},
] as const;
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
function textOf(node: Node): string {
  return typeof node?.text === "string" ? node.text : Array.isArray(node?.content) ? node.content.map(textOf).join("") : "";
}

export function ichimokuArticlePilot(language: string, slug: string, doc: Record<string, unknown>, cover: string | null) {
  if (language !== "pt" || slug !== ichimokuPilotSlug || !ichimokuExampleValid ||
    doc.type !== "doc" || !Array.isArray(doc.content)) return null;
  const nodes: Node[] = doc.content;
  const heads = nodes.flatMap(node => node?.type === "heading" ? [anchorText(textOf(node))] : []);
  const positions = sectionOrder.map(heading => heads.indexOf(heading));
  if (positions.some((pos,i) => pos < 0 || pos !== heads.lastIndexOf(sectionOrder[i]) ||
    (i > 0 && pos <= positions[i-1]))) return null;
  return resolveEditorialPlan(doc,cover,examples,decorativeIchimokuImages);
}
