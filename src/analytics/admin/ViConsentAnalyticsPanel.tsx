import { countryDisplayName } from "../regions";
import { CONSENT_DISCLOSURE_THRESHOLD, type ConsentPanelData } from "./consentPanelData";

const languageNames = new Intl.DisplayNames(["pt-BR"],{type:"language"});
const format = new Intl.NumberFormat("pt-BR");
const percent = new Intl.NumberFormat("pt-BR",{style:"percent",maximumFractionDigits:1});
const provenance:Record<string,string> = {
  cdn:"CDN · estimativa de rede",
  timezone:"Fuso · inferido",
  locale:"Idioma/região · inferido",
  unknown:"Procedência desconhecida",
};
const actionNames:Record<string,string> = {
  canal_formiga_banner_click:"Formiga",
  canal_lobo_banner_click:"Lobo",
  canal_elite_banner_click:"Elite",
  select_banner_click:"Select",
  private_banner_click:"Private",
  binance_banner_click:"Binance",
  base_educacional_banner_click:"Base educacional",
  artigos_lobo_banner:"Lobo · artigos",
  select_faq_conversation_click:"Select · conversar",
  select_faq_structure_click:"Select · conhecer estrutura",
  private_faq_analysis_click:"Private · análise",
  private_faq_team_click:"Private · equipe",
  support_harpia_click:"Atendimento · abrir contato",
  artigos_video_play:"Artigos · reproduzir vídeo",
  artigos_video_external:"Artigos · vídeo externo",
};

function Metric({ label,value,hint }: {label:string;value:string;hint:string}){
  return <div className="min-w-0 rounded-lg border border-line/15 p-3">
    <dt className="text-xs font-semibold text-paper/65">{label}</dt>
    <dd className="mt-1 font-serif text-2xl text-paper">{value}</dd>
    <p className="mt-1 break-words text-xs text-paper/55">{hint}</p>
  </div>;
}
type DisplayRow={key:string;label:string;value:string};
function Group({ label,rows }: {label:string;rows:DisplayRow[]|null}){
  return <section className="min-w-0 rounded-lg border border-line/15 p-3">
    <h4 className="text-sm font-semibold text-paper">{label}</h4>
    {rows?.length ? <ul className="mt-2 space-y-2 text-xs">
      {rows.map(r=><li key={r.key} className="grid gap-1 sm:grid-cols-[minmax(0,1fr)_auto]">
        <span className="break-words text-paper/80">{r.label}</span><span className="text-paper/65">{r.value}</span>
      </li>)}
    </ul>:<p className="mt-2 text-xs text-paper/65">{rows===null?"N/D · detalhamento indisponível":"Sem grupos acima do limite de privacidade."}</p>}
  </section>;
}

export function ViConsentAnalyticsPanel({ data }: { data:ConsentPanelData }){
  const s=data.summary;
  const below=data.state==="suppressed";
  const unavailable=data.state==="unavailable";
  const rows=data.breakdown;
  const coverage=s && s.allPageViews>0 ? s.consentedPageViews/s.allPageViews : null;
  const coverageHint="Visitas medidas são de abas que aceitaram analytics; não equivalem a pessoas nem cobrem todo o tráfego.";
  return <section aria-labelledby="measured-visits-title" className="min-w-0 rounded-xl border border-line/20 bg-paper/[0.02] p-4 sm:p-6">
    <h3 id="measured-visits-title" className="text-sm font-bold uppercase tracking-wider text-paper/80">
      Medição consentida {data.state!=="period"?"· "+data.label:""}
    </h3>
    <p className="mt-2 max-w-3xl text-sm text-paper/65">{coverageHint} Uma nova visita começa após 30 minutos de inatividade.</p>
    {data.state==="period"?<p className="mt-3 text-sm text-paper/65">Selecione 7, 14, 30, 60 ou 90 dias para ver esta medição.</p>:<>
      <dl className="mt-4 grid gap-3 sm:grid-cols-3">
        <Metric label="Visitas observadas" value={s?.visits==null?"N/D":format.format(s.visits)} hint="IDs efêmeros por aba; série distinta do histórico."/>
        <Metric label="Visualizações consentidas" value={s?format.format(s.consentedPageViews):"N/D"} hint="Somente eventos com aceite registrados pela nova coleta."/>
        <Metric label="Parcela dos registros na coleta nova" value={coverage==null?"N/D":percent.format(coverage)}
          hint={s?`${format.format(s.consentedPageViews)} de ${format.format(s.allPageViews)} visualizações registradas; não é taxa de aceite.`:"A base registrada não inclui visitantes que recusaram."}/>
      </dl>
      {unavailable?<p className="mt-3 text-sm text-paper/65">Medição indisponível para o período. N/D não significa que ninguém acessou.</p>:null}
      {below?<p className="mt-3 text-sm text-paper/65">Sem volume suficiente para exibir: no mínimo {CONSENT_DISCLOSURE_THRESHOLD} visitas observadas.</p>:null}
      {data.state==="ready"?<>
        <p className="my-3 text-xs text-paper/60">Até cinco grupos por seção. Grupos com menos de {CONSENT_DISCLOSURE_THRESHOLD} visitas não aparecem. Países e grupos não devem ser somados.</p>
        <div className="grid gap-3 xl:grid-cols-2">
          <Group label="País e procedência" rows={rows?rows.countries.slice(0,5).map((r,i)=>({
            key:`country-${i}`,label:`${r.code?countryDisplayName(r.code):"País N/D"} · ${provenance[r.provenance]}`,value:`${format.format(r.visits)} visitas`,
          })):null}/>
          <Group label="Idiomas das páginas observadas" rows={rows?rows.locales.slice(0,5).map(r=>({
            key:r.locale,label:languageNames.of(r.locale)??r.locale,value:`${format.format(r.visits)} visitas`,
          })):null}/>
          <Group label="Origens e campanhas (UTM)" rows={rows?rows.campaigns.slice(0,5).map((r,i)=>({
            key:`campaign-${i}`,label:[r.source,r.medium,r.campaign].filter(Boolean).join(" · "),value:`${format.format(r.visits)} visitas`,
          })):null}/>
          <Group label="Cliques nos CTAs marcados" rows={rows?rows.actions.slice(0,5).map((r,i)=>({
            key:`action-${i}`,label:actionNames[r.action] ?? "CTA do site",value:`${format.format(r.clicks)} cliques`,
          })):null}/>
        </div>
      </>:null}
    </>}
  </section>;
}
