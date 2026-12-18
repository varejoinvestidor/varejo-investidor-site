"use client";

import { panelText, panelIntl, type PanelLanguage } from "./rolloutCopy";

import { useMemo, useState } from "react";
import { GlobalPanelMark, contextMarks } from "./GlobalPanelMarks";
import { globalPanelContextIndicators, globalPanelIndicators, type GlobalPanelContextMetric, type GlobalPanelCountry, type GlobalPanelMetric } from "../../../src/data/globalCountryPanelTypes";

type Lang = PanelLanguage;
const format = (value: number, lang: Lang, digits = 1) => new Intl.NumberFormat(panelIntl[lang], { maximumFractionDigits: digits }).format(value);
const percent = (value: number, lang: Lang) => new Intl.NumberFormat(panelIntl[lang], { style: "percent", maximumFractionDigits: 1 }).format(value / 100);
const ctxSource = (metric: GlobalPanelContextMetric, country: GlobalPanelCountry) => `https://data.worldbank.org/indicator/${globalPanelContextIndicators[metric]}?locations=${country.code}`;
const rankList = [
  ["gdp", "PIB nominal (US$)", "Nominal GDP (USD)"],
  ["gdpGrowth", "Crescimento real do PIB", "Real GDP growth"],
  ["population", "População", "Population"],
  ["inflation", "Inflação ao consumidor", "Consumer inflation"],
  ["unemployment", "Desemprego", "Unemployment"],
  ["centralDebt", "Dívida do governo central (% do PIB)", "Central government debt (% of GDP)"],
] satisfies [GlobalPanelMetric,string,string][];

export function GlobalPanelContext({ country, lang, mode }: { country: GlobalPanelCountry; lang: Lang; mode: "people" | "exterior" }) {
  const isPeople = mode === "people";
  const group: Array<[GlobalPanelContextMetric, string, string, "years" | "pct" | "usd"]> = isPeople ? [
    ["life", "Expectativa de vida ao nascer", "Life expectancy at birth", "years"],
    ["lifeFemale", "Expectativa de vida · mulheres", "Life expectancy · women", "years"],
    ["lifeMale", "Expectativa de vida · homens", "Life expectancy · men", "years"],
    ["sanitation", "Acesso ao saneamento básico", "Access to basic sanitation", "pct"],
    ["healthShare", "Gasto público doméstico em saúde", "Domestic public health spending", "pct"],
    ["gdpPerCapita", "PIB nominal por habitante", "Nominal GDP per capita", "usd"],
  ] : [
    ["exportsShare", "Exportações de bens e serviços", "Exports of goods and services", "pct"],
    ["importsShare", "Importações de bens e serviços", "Imports of goods and services", "pct"],
  ];
  const obs = country.context;
  const e = obs?.exportsShare, i = obs?.importsShare;
  const unitAxis = Math.max(100, isPeople ? 100 : e?.value ?? 0, isPeople ? 100 : i?.value ?? 0);
  const commonTrade = e && i && e.year === i.year ? e.value - i.value : undefined;
  return (
    <div className="vi-tools-panel global-context">
      <h3>{isPeople ? (panelText(lang, "Como vive a população?", "How do people live?")) : (panelText(lang, "Quanto a economia negocia com o exterior?", "How much does the economy trade?"))}</h3>
      <p className="global-panel-note">{isPeople ? (panelText(lang, "Expectativa de vida, acesso a serviços e produção por pessoa respondem a perguntas diferentes. PIB por habitante não é salário nem mede a distribuição da renda.", "Life expectancy, access to services and output per person answer different questions. GDP per capita is not a salary or a measure of income distribution.")) : (panelText(lang, "Exportações e importações são medidas em relação ao PIB. Podem superar 100% em economias muito abertas. A série não informa os principais parceiros comerciais.", "Exports and imports are measured against GDP. They can exceed 100% in very open economies. These series do not identify principal trade partners."))}</p>
      <ul className="global-context-list">
        {group.map(([key,ptText,enText,unit]) => {
          const value = obs?.[key];
          const text = !value ? (panelText(lang, "Sem dado na fonte", "Not reported")) : unit === "years" ? `${format(value.value,lang)} ${panelText(lang, "anos", "years")}` : unit === "pct" ? `${percent(value.value,lang)}${key === "exportsShare" || key === "importsShare" || key === "healthShare" ? (panelText(lang, " do PIB", " of GDP")) : ""}` : new Intl.NumberFormat(panelIntl[lang],{style:"currency",currency:"USD",maximumFractionDigits:0}).format(value.value);
          const max = unit === "years" ? 100 : unitAxis;
          const visual = value && unit !== "usd" ? Math.min(100,Math.max(0,value.value / max * 100)) : null;
          return <li key={key}>
            <div className="global-context-label"><strong className="global-panel-mark-title"><GlobalPanelMark kind={contextMarks[key]} compact /><span>{panelText(lang, ptText, enText)}</span></strong><span>{text}{value && <small> · {value.year}</small>}</span></div>
            {visual != null && <div className="global-context-bar" aria-hidden="true"><i style={{width:`${visual}%`}} /></div>}
            <a className="global-panel-source" href={ctxSource(key,country)} target="_blank" rel="noopener noreferrer">{panelText(lang, "Fonte ↗", "Source ↗")}</a>
          </li>;
        })}
      </ul>
      {commonTrade !== undefined && e && <p className="global-panel-note">{panelText(lang, "Exportações menos importações", "Exports minus imports")}: <strong>{format(commonTrade,lang)} {panelText(lang, "p.p. do PIB", "pp of GDP")}</strong> · {e.year}.</p>}
    </div>
  );
}

export function GlobalFiscalScale({ country, lang }: {country:GlobalPanelCountry;lang:Lang}) {
  const gdp = country.metrics.gdpLocal, interest = country.metrics.interestLocal, tax = country.metrics.taxShare;
  const same = gdp && interest && gdp.year === interest.year && gdp.value > 0 ? interest.value / gdp.value * 100 : null;
  const bars = [
    [panelText(lang, "Receita tributária", "Tax revenue"), tax?.value, tax?.year, "capital"],
    [panelText(lang, "Juros do governo", "Government interest"), same ?? undefined, same != null ? gdp?.year : undefined, "time"],
  ] as const;
  return <div className="vi-tools-panel global-context mb-4">
    <h3>{panelText(lang, "O governo em relação ao PIB", "Government figures relative to GDP")}</h3>
    <p className="global-panel-note">{panelText(lang, "São medidas separadas, não parcelas de uma mesma conta: receita tributária não é a receita pública total, e juros não são o gasto total. Só comparamos juros e PIB quando os dois dados têm o mesmo ano.", "These are separate measures, not slices of the same total. Tax revenue is not all public revenue and interest is not total spending. We compare interest with GDP only when both refer to the same year.")}</p>
    <ul className="global-context-list">
      {bars.map(([label,value,year,mark]) => <li key={label}><div className="global-context-label"><strong className="global-panel-mark-title"><GlobalPanelMark kind={mark} compact /><span>{label}</span></strong><span>{value === undefined ? (panelText(lang, "Sem dado comparável", "Not comparable")) : `${percent(value,lang)} · ${year}`}</span></div>{value !== undefined && <div className="global-context-bar" aria-hidden="true"><i style={{width:`${Math.max(0,Math.min(100,value))}%`}} /></div>}</li>)}
    </ul>
  </div>;
}

export function GlobalPanelRanking({ countries, selected, name, lang, onSelect }: { countries:GlobalPanelCountry[];selected:string;name:(c:GlobalPanelCountry)=>string;lang:Lang;onSelect:(code:string)=>void }) {
  const [metric,setMetric] = useState<GlobalPanelMetric>("gdp");
  const [chosenYear,setChosenYear] = useState<number>();
  const [ascending,setAscending] = useState(false);
  const counts = useMemo(() => {
    const m = new Map<number,number>();
    for(const c of countries){const obs=c.metrics[metric];if(obs)m.set(obs.year,(m.get(obs.year)??0)+1);}
    return [...m.entries()].sort(([a],[b])=>b-a);
  },[metric,countries]);
  const defaultYear = counts.slice().sort(([ay,ac],[by,bc])=>bc-ac||by-ay)[0]?.[0];
  const year = counts.some(([y])=>y===chosenYear) ? chosenYear : defaultYear;
  const rows = year === undefined ? [] : countries.filter(c=>c.metrics[metric]?.year===year).sort((a,b)=>(ascending?1:-1)*(a.metrics[metric]!.value-b.metrics[metric]!.value)||a.code.localeCompare(b.code));
  const top = rows.slice(0,10);
  const at = rows.findIndex(c=>c.code===selected);
  const current = at >= 10 ? rows[at] : null;
  const render = (c:GlobalPanelCountry,n:number) => {
    const locale=panelIntl[lang];
    const value=c.metrics[metric]!.value;
    const val=metric==="gdp" ? new Intl.NumberFormat(locale,{style:"currency",currency:"USD",notation:"compact",maximumFractionDigits:2}).format(value) : metric==="population" ? format(value,lang,0) : percent(value,lang);
    return <li key={c.code} data-ranking-selected={selected===c.code ? "1" : undefined}><span>{n}</span><button type="button" onClick={()=>onSelect(c.code)}>{name(c)}</button><strong>{val}</strong></li>;
  };
  return <div className="vi-tools-panel global-context">
    <h3>{panelText(lang, "Ranking por ano de referência", "Ranking by reference year")}</h3>
    <p className="global-panel-note">{panelText(lang, "Este recorte inclui apenas economias cujo dado mais recente é do ano escolhido. Países com último dado de outro ano ficam fora. Padrão: ano com maior cobertura.", "This view includes only economies whose latest observation is from the selected year. Economies with a different latest year are excluded. Default: best-covered year.")}</p>
    <div className="global-panel-context-controls">
      <div className="global-panel-country-pick"><label htmlFor="rank-metric">{panelText(lang, "Indicador", "Indicator")}</label><select id="rank-metric" value={metric} onChange={e=>{setMetric(e.target.value as GlobalPanelMetric);setChosenYear(undefined);}}>{rankList.map(([key,ptText,enText])=><option key={key} value={key}>{panelText(lang, ptText, enText)}</option>)}</select></div>
      <div className="global-panel-country-pick"><label htmlFor="rank-year">{panelText(lang, "Ano", "Year")}</label><select id="rank-year" value={year ?? ""} onChange={e=>setChosenYear(Number(e.target.value))}>{counts.map(([y,n])=><option key={y} value={y}>{y} · {n} {panelText(lang, "economias", "economies")}</option>)}</select></div>
      <button className="vi-tools-button" type="button" onClick={()=>setAscending(!ascending)}>{ascending ? (panelText(lang, "Menor primeiro", "Smallest first")) : (panelText(lang, "Maior primeiro", "Largest first"))}</button>
    </div>
    <ol className="global-panel-ranking">{top.map((c,j)=>render(c,j+1))}{current&&render(current,at+1)}</ol>
    <a className="global-panel-source" href={`https://data.worldbank.org/indicator/${globalPanelIndicators[metric]}`} target="_blank" rel="noopener noreferrer">{panelText(lang, "Série no Banco Mundial ↗", "World Bank series ↗")}</a>
  </div>;
}
