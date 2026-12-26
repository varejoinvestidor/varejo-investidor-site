import { loadSearchConsole } from "./searchConsole";
import type { SearchMetrics } from "./searchConsoleData";
const num=new Intl.NumberFormat("pt-BR"); const dec=new Intl.NumberFormat("pt-BR",{maximumFractionDigits:1});
const pct=new Intl.NumberFormat("pt-BR",{style:"percent",maximumFractionDigits:1});
function Row({label,metric}:{label:string;metric?:SearchMetrics}) {return <tr className="border-t border-line/15"><th scope="row" className="p-3 text-left">{label}</th><td className="p-3">{metric?num.format(metric.impressions):"N/D"}</td><td className="p-3">{metric?num.format(metric.clicks):"N/D"}</td><td className="p-3">{metric?pct.format(metric.ctr):"N/D"}</td><td className="p-3">{metric?.position!=null?dec.format(metric.position):"N/D"}</td></tr>}
export async function SearchConsolePanel({period}:{period:string|undefined}) {
  const data=await loadSearchConsole(period);
  return <section aria-labelledby="search-console-title" className="min-w-0 rounded-xl border border-line/20 bg-paper/[0.02] p-4 sm:p-6">
    <h3 id="search-console-title" className="text-sm font-bold uppercase tracking-wider text-paper/80">Busca orgânica · Google Search Console</h3>
    <p className="mt-2 text-sm text-paper/65">Dados finais do Google, separados das visualizações de artigos e da telemetria consentida. Impressões e cliques de pesquisa não equivalem a visitantes ou vendas.</p>
    {data.start&&data.end?<p className="mt-2 text-xs text-paper/65">Recorte consolidado: {data.start} a {data.end} (horário do Pacífico; exclui os três dias mais recentes).</p>:null}
    <div className="mt-4 overflow-x-auto"><table className="w-full text-sm tabular-nums"><thead><tr className="text-paper/70"><th className="p-3 text-left">Origem</th><th className="p-3">Impressões</th><th className="p-3">Cliques</th><th className="p-3">CTR</th><th className="p-3">Posição média</th></tr></thead><tbody><Row label="Site" metric={data.site}/><Row label="Artigos (24 idiomas)" metric={data.articles}/></tbody></table></div>
    {data.state!=="ready"?<p className="mt-3 text-sm text-paper/65">{data.state==="unconfigured"?"Conexão de leitura ainda não autorizada/configurada. Nenhum dado presumido.":data.state==="today"?"Selecione 7, 14, 30, 60 ou 90 dias: dados consolidados não são em tempo real.":"Fonte indisponível neste momento. Não significa zero acessos."}</p>:null}
    <p className="mt-3 text-xs text-paper/60">CTR = cliques ÷ impressões. A posição é uma média do Google. Site e artigos têm agregações diferentes; não some os valores. Visitas, cliques para WhatsApp, ingressos e vendas são medidos separadamente.</p>
    <a href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-semibold text-gold hover:underline">Abrir Search Console</a>
  </section>;
}
