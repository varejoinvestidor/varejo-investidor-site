import "server-only";
import { createHash } from "node:crypto";
import { parseYouTubeVideoId } from "../editor/youtubeEmbed";
import catalog from "./editorialExampleEntries.pt.json";
import manifests from "./editorialExampleAnchors.pt.json";
import englishCatalog from "./editorialExampleEntries.en.json";
import englishManifests from "./editorialExampleAnchors.en.json";
import spanishCatalog from "./editorialExampleEntries.es.json";
import spanishManifests from "./editorialExampleAnchors.es.json";
import { usesOriginalTradingArticle } from "./originalTradingArticles";
import { anchorText, resolveEditorialPlan, type ExampleAnchor } from "./editorialTrio";

export type EditorialExercise = Readonly<{
  id: string;
  kind: "visual" | "scenario" | "checkpoint";
  title: string;
  prompt: string;
  options: readonly [EditorialAnswer, EditorialAnswer];
  metrics: readonly string[];
  assumptions: string;
}>;
export type EditorialExamplesView = {
  examples: readonly { anchor:ExampleAnchor; exercise:EditorialExercise }[];
  fallback: readonly EditorialExercise[] | null;
  treasury: boolean;
};
type EditorialAnswer = Readonly<{ label: string; correct: boolean; feedback: string }>;
type SafeManifest = { anchors: [ExampleAnchor, ExampleAnchor, ExampleAnchor]; decorative: string[] };
type MediaManifest = { position: "after-video" | "after-embed"; videoId: string; headingHash?: string };
const treasuryArticleSlug = "patrimonio-10-milhoes-caixa-90-dias";
const treasuryReplacement = {
  src:"https://ztqezyntjvtjfrxfchaf.supabase.co/storage/v1/object/public/publisher-media/uploads/1797047389932-Patrimonio-sem-caixa-grafico-3D.png",
  alt:"Gráfico de saldo sem novas entradas: R$ 300 mil hoje, R$ 120 mil no dia 30, déficit de R$ 20 mil no dia 60 e déficit de R$ 320 mil no dia 90.",
};
const videoIdPattern = /^[a-zA-Z0-9_-]{11}$/;
const handBuilt = new Set([
  "a-arquitetura-de-um-multi-family-office",
  "ichimoku-o-mercado-nao-e-uma-colecao-de-sinais-e-um-sistema-de-relacoes",
]);
const dictionary: Readonly<Record<string, unknown>> = catalog;
const published: Readonly<Record<string, unknown>> = manifests;
export function shouldLiftPtArticleCover(language:string,slug:string):boolean {
  return language === "pt" && !usesOriginalTradingArticle(language,slug) && (handBuilt.has(slug) || Object.prototype.hasOwnProperty.call(dictionary,slug));
}
function object(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}
const bounded = (v: unknown, max: number): v is string => typeof v === "string" && v.trim().length > 0 && v.length <= max;
function answer(value: unknown): value is EditorialAnswer {
  return object(value) && bounded(value.label,180) && typeof value.correct === "boolean" && bounded(value.feedback,480);
}
function exercises(value: unknown): value is [EditorialExercise, EditorialExercise, EditorialExercise] {
  return Array.isArray(value) && value.length === 3 && ["visual","scenario","checkpoint"].every((kind,index) => {
    const v=value[index];
    if (!object(v) || v.kind !== kind || !bounded(v.id,190) || !bounded(v.title,180) || !bounded(v.prompt,570) ||
        (typeof v.assumptions !== "string" || v.assumptions.length > 460 || (kind === "scenario" && !v.assumptions.trim())) || !Array.isArray(v.metrics) || v.metrics.length > 5 ||
        !v.metrics.every(m => bounded(m,170)) || !Array.isArray(v.options) || v.options.length !== 2 ||
        !v.options.every(answer)) return false;
    return v.options[0].label !== v.options[1].label && v.options[0].correct !== v.options[1].correct;
  }) && new Set(value.map(v => v.id)).size === 3;
}

function manifest(value: unknown): value is SafeManifest {
  return object(value) && Array.isArray(value.anchors) && value.anchors.length === 3 &&
    value.anchors.every(a=>object(a) && (a.type === "heading" || a.type === "paragraph") &&
      (a.edge === "before" || a.edge === "after") && bounded(a.text,400)) &&
    Array.isArray(value.decorative) && value.decorative.every(u=>typeof u === "string" && /^https:\/\//.test(u));
}

function mediaGuard(value:unknown): value is MediaManifest {
  return object(value) && typeof value.videoId==="string" && videoIdPattern.test(value.videoId) &&
    (value.position==="after-video" || (value.position==="after-embed" && typeof value.headingHash==="string" &&
      /^[a-f0-9]{64}$/.test(value.headingHash)));
}
function text(node:unknown): string {
  if (!object(node)) return "";
  if (typeof node.text==="string") return node.text;
  if (!Array.isArray(node.content)) return "";
  return node.content.map(text).join("");
}
function confirmedMedia(record:MediaManifest, doc:Record<string,unknown>, headerVideoId:string|null): boolean {
  if (doc.type !== "doc" || !Array.isArray(doc.content)) return false;
  const nodes = doc.content.filter(n=>!(object(n)&&n.type==="paragraph"&&!anchorText(text(n))&&
    (!Array.isArray(n.content)||!n.content.length)));
  if (record.position === "after-video") return headerVideoId === record.videoId && !nodes.length;
  if (nodes.length !== 2 || !object(nodes[0]) || !object(nodes[1]) || nodes[0].type !== "heading" ||
      nodes[1].type !== "youtube" || !object(nodes[1].attrs) || typeof nodes[1].attrs.src !== "string" ||
      parseYouTubeVideoId(nodes[1].attrs.src) !== record.videoId) return false;
  return createHash("sha256").update(anchorText(text(nodes[0]))).digest("hex") === record.headingHash;
}
// Targeted render-only fixes for misspellings in the three existing English articles.
const englishArticleCopy: Readonly<Record<string, ReadonlyArray<readonly [string,string]>>> = {
  "india-the-new-frontier-of-global-capital": [
    ["PPE — Wisdomtree India Earnings Fund","EPI — WisdomTree India Earnings Fund"],
    ["PPE presents a different approach.","EPI takes a different approach."],
    ["for INDA and PPE and 2026 documentation","for INDA and EPI and 2026 documentation"],
    ["and the PPE uses a corporate results-oriented methodology","and EPI tracks an earnings-weighted index"],
  ],
  "forex-the-currency-market-and-the-invisible-dispute-between-economies": [
    ["2. A coin always has another side","2. Every currency quote has two sides"],
    ["6. A global market in different spindles","6. A global market across time zones"],
  ],
};
function polishLocalizedArticle(document: Record<string,unknown>, slug:string, language:string):Record<string,unknown> {
  const edits = language === "en" ? englishArticleCopy[slug] : language === "es" && slug === "india-la-nueva-frontera-del-capital-global" ? [
    ["Indy — iShares India 50 ETF", "INDY — iShares India 50 ETF"],
    ["PPE — Fondo de ganancias de WisdomTree India", "EPI — WisdomTree India Earnings Fund"],
  ] as const : undefined;
  if (!edits) return document;
  const replacements: ReadonlyArray<readonly [string, string]> = edits;
  function visit(node:unknown):unknown {
    if (!object(node)) return node;
    if (node.type === "text" && typeof node.text === "string") {
      const before = node.text;
      const after = replacements.reduce((value,[from,to])=>value.replace(from,to),before);
      return before === after ? node : {...node,text:after};
    }
    return Array.isArray(node.content) ? {...node,content:node.content.map(visit)} : node;
  }
  return visit(document) as Record<string,unknown>;
}
export function editorialExampleCatalog(language: string, slug: string, document: Record<string, unknown>, cover: string | null, headerVideoId:string|null): {content:Record<string,unknown>;view:EditorialExamplesView} | null {
  const entries: Readonly<Record<string, unknown>> = language === "en" ? englishCatalog : language === "es" ? spanishCatalog : dictionary;
  const anchors: Readonly<Record<string, unknown>> = language === "en" ? englishManifests : language === "es" ? spanishManifests : published;
  if ((language !== "pt" && language !== "en" && language !== "es") || usesOriginalTradingArticle(language,slug) || (language === "pt" && handBuilt.has(slug)) ||
      !Object.prototype.hasOwnProperty.call(entries,slug) || !Object.prototype.hasOwnProperty.call(anchors,slug)) return null;
  const content = entries[slug], record = anchors[slug];
  if (!exercises(content)) return null;
  if (mediaGuard(record)) {
    return confirmedMedia(record,document,headerVideoId) ? { content:document, view:{fallback:content,examples:[],treasury:false} } : null;
  }
  if (!manifest(record)) return null;
  const plan = record.anchors.map((anchor,i)=>({anchor,exercise:content[i]}));
  const result = resolveEditorialPlan(document,cover,plan,new Set(record.decorative),slug===treasuryArticleSlug?treasuryReplacement:undefined);
  return result ? { content:polishLocalizedArticle(result.content,slug,language),view:{examples:result.examples,fallback:null,treasury:slug===treasuryArticleSlug} } : null;
}
