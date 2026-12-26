import "server-only";
import { createPublisherServiceClient } from "../../publisher/supabase/service";
import { resolveAnalyticsRange } from "../periods";
const format=new Intl.NumberFormat("pt-BR");
function display(v:unknown){const n=typeof v==='string'&&/^\d+$/.test(v)?Number(v):v;return typeof n==='number'&&Number.isSafeInteger(n)&&n>=0?format.format(n):'N/D';}
export async function ArticleEngagementPanel({period,enabled}:{period:string;enabled:boolean}) {
  let row:Record<string,unknown>={};
  const range=resolveAnalyticsRange(period);
  if(enabled && range.key!=="today"){
    try {const db=createPublisherServiceClient();if(db){const {data,error}=await db.rpc("analytics_article_engagement_v1",{p_from:range.from.toISOString(),p_to:range.to.toISOString()});if(!error&&Array.isArray(data)&&data.length===1)row=data[0]??{};}}catch{/* N/D, no legacy fallback */}
  }
  return <section aria-labelledby="article-engagement-title" className="rounded-xl border border-line/20 bg-paper/[0.02] p-4 sm:p-6">
    <h3 id="article-engagement-title" className="text-sm font-bold uppercase tracking-wider text-paper/80">Jornada editorial · medição consentida</h3>
    <dl className="mt-4 grid gap-3 sm:grid-cols-3">{[{label:"Visualizações na área de artigos",value:row.article_path_views},{label:"Cliques no CTA Formiga",value:row.formiga_cta_clicks},{label:"Cliques no CTA Lobo",value:row.lobo_cta_clicks}].map(item=><div key={item.label} className="rounded-lg border border-line/15 p-3"><dt className="text-xs text-paper/65">{item.label}</dt><dd className="text-2xl font-serif text-paper">{display(item.value)}</dd></div>)}</dl>
    <p className="mt-3 text-xs text-paper/65">A área de artigos inclui catálogo e páginas de leitura. Só mostramos grupos com pelo menos 5 visitas consentidas. Clique em canal não é ingresso; leitura completa, ingressos e vendas ficam N/D sem comprovação. Não há fusão com Search Console nem rastreamento adicional.</p>
  </section>;
}
