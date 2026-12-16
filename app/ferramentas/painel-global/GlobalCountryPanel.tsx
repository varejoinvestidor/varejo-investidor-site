"use client";

import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { SiteChrome, SupportFooter, useSiteLocale } from "../../../src/components/SiteSections";
import { GlobalCountryGlobe } from "../../../src/components/atlas/GlobalCountryGlobe";
import { globalPanelIndicators, type GlobalPanelCountry, type GlobalPanelMetric, type GlobalPanelSnapshot } from "../../../src/data/globalCountryPanelTypes";
import { localizedPath } from "../../../src/i18n/routing";
import { GlobalPanelHistory } from "./GlobalPanelHistory";
import { GlobalPanelMark, indicatorMarks } from "./GlobalPanelMarks";
import type { FinanceMark } from "../../../src/components/FinanceCardVisual";
import { GlobalFiscalScale, GlobalPanelContext, GlobalPanelRanking } from "./GlobalPanelContext";
import "./global-country-panel.css";

type Lang = "pt" | "en";
type Tab = "economy" | "people" | "fiscal" | "exterior" | "history" | "compare" | "ranking" | "sources";

const panelMarks = {
  economy: "growth",
  people: "world",
  fiscal: "balance",
  exterior: "liquidity",
  history: "time",
  compare: "lots",
  ranking: "volume",
  sources: "world",
} satisfies Record<Tab, FinanceMark>;

const sectionMetrics: Record<"economy" | "fiscal", GlobalPanelMetric[]> = {
  economy: ["gdp", "gdpGrowth", "population", "inflation", "unemployment"],
  fiscal: ["taxShare", "interestLocal", "centralDebt"],
};
const metrics: Record<GlobalPanelMetric, [string, string, "usd" | "local" | "count" | "pct"]> = {
  gdp: ["PIB nominal", "Nominal GDP", "usd"],
  gdpLocal: ["PIB em moeda local", "GDP in local currency", "local"],
  gdpGrowth: ["Crescimento real do PIB", "Real GDP growth", "pct"],
  population: ["População", "Population", "count"],
  inflation: ["Inflação ao consumidor", "Consumer inflation", "pct"],
  unemployment: ["Desemprego (estimativa OIT)", "Unemployment (ILO estimate)", "pct"],
  taxShare: ["Receita tributária (% do PIB)", "Tax revenue (% of GDP)", "pct"],
  interestLocal: ["Juros pagos pelo governo", "Government interest payments", "local"],
  centralDebt: ["Dívida do governo central (% do PIB)", "Central government debt (% of GDP)", "pct"],
};

function nameOf(country: GlobalPanelCountry, lang: Lang, names: Intl.DisplayNames) {
  try {
    return names.of(country.iso2) || country.name;
  } catch {
    return country.name || country.code;
  }
}
function indicatorUrl(metric: GlobalPanelMetric, code?: string) {
  return `https://data.worldbank.org/indicator/${globalPanelIndicators[metric]}${code ? `?locations=${code}` : ""}`;
}
function amount(value: number, unit: "usd" | "local" | "count" | "pct", country: GlobalPanelCountry, lang: Lang) {
  const locale = lang === "pt" ? "pt-BR" : "en-US";
  if (unit === "pct") return new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 }).format(value / 100);
  const currency = unit === "usd" ? "USD" : unit === "local" ? country.currency : null;
  if (currency && /^[A-Z]{3}$/.test(currency)) {
    return new Intl.NumberFormat(locale, { style: "currency", currency, notation: "compact", maximumFractionDigits: 2 }).format(value);
  }
  const number = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 2 }).format(value);
  return unit === "local" ? `${number} ${lang === "pt" ? "em moeda local" : "in local currency"}` : number;
}

export function GlobalCountryPanel({ snapshot, initialCountry, initialLanguage }: {
  snapshot: GlobalPanelSnapshot; initialCountry?: string; initialLanguage: Lang;
}) {
  const { locale, t, changeLocale } = useSiteLocale();
  const lang = locale === "pt" ? "pt" : initialLanguage;
  const pt = lang === "pt";
  const [selected, setSelected] = useState(initialCountry?.toUpperCase() || "BRA");
  const [peer, setPeer] = useState("USA");
  const [historyCompare, setHistoryCompare] = useState(false);
  const [tab, setTab] = useState<Tab>("economy");
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const compact = window.matchMedia("(min-width: 1024px)");
    const sync = () => setWide(compact.matches);
    const reflectHash = () => {
      const key = window.location.hash.replace(/^#global-/, "");
      if (["economy","people","fiscal","exterior","history","compare","ranking","sources"].includes(key)) setTab(key as Tab);
    };
    sync();
    reflectHash();
    compact.addEventListener("change", sync);
    window.addEventListener("hashchange", reflectHash);
    return () => { compact.removeEventListener("change", sync); window.removeEventListener("hashchange", reflectHash); };
  }, []);
  function jumpPanel(event: MouseEvent<HTMLAnchorElement>, panel: Tab) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setTab(panel);
    window.history.replaceState(window.history.state, "", `#global-${panel}`);
    requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(`global-${panel}`)?.scrollIntoView({block:"start"})));
  }
  const names = useMemo(() => new Intl.DisplayNames([lang], { type: "region" }), [lang]);
  const countries = useMemo(() => snapshot.countries.slice().sort((a, b) => nameOf(a, lang, names).localeCompare(nameOf(b, lang, names), lang)), [snapshot.countries, lang, names]);
  const options = useMemo(() => countries.map((c) => ({ code: c.code, name: nameOf(c, lang, names) })), [countries, lang, names]);
  const codes = useMemo(() => countries.map(({code}) => code), [countries]);
  const country = countries.find(c => c.code === selected) ?? countries.find(c => c.code === "BRA") ?? countries[0];
  const comparator = countries.find(c => c.code === peer && c.code !== country?.code) ?? countries.find(c => c.code !== country?.code);
  const checkedAt = snapshot.checkedAt ? new Date(snapshot.checkedAt) : null;
  const date = checkedAt && Number.isFinite(checkedAt.valueOf())
    ? new Intl.DateTimeFormat(pt ? "pt-BR" : "en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(checkedAt) + " UTC"
    : null;
  const label = pt ? "País ou economia" : "Country or economy";
  const absent = pt ? "Sem dado na fonte" : "Not reported by source";
  const name = country ? nameOf(country, lang, names) : "";
  const tabs: [Tab,string][] = pt
    ? [["economy","Economia"],["people","Pessoas e serviços"],["fiscal","Contas públicas"],["exterior","Exterior"],["history","Histórico e gráficos"],["compare","Comparar"],["ranking","Ranking"],["sources","Fontes"]]
    : [["economy","Economy"],["people","People and services"],["fiscal","Public finances"],["exterior","External trade"],["history","History and charts"],["compare","Compare"],["ranking","Ranking"],["sources","Sources"]];

  function choose(code: string) {
    if (!countries.some(c => c.code === code)) return;
    setSelected(code);
    const u = new URL(window.location.href);
    u.searchParams.set("pais", code);
    window.history.replaceState(window.history.state, "", u);
  }

  const gdp = country?.metrics.gdp;
  const tax = country?.metrics.taxShare;
  const interest = country?.metrics.interestLocal;
  const taxesSameYear = gdp && tax && gdp.year === tax.year;
  const averages = country ? [
    { mark: indicatorMarks.gdp, label: pt ? "Produção por dia" : "Output per day", value: gdp ? amount(gdp.value / 365, "usd", country, lang) : absent, year: gdp?.year, href: indicatorUrl("gdp", country.code), daily: true },
    { mark: indicatorMarks.taxShare, label: taxesSameYear ? (pt ? "Tributos por dia" : "Tax revenue per day") : (pt ? "Receita tributária (% do PIB)" : "Tax revenue (% of GDP)"), value: taxesSameYear ? amount(gdp.value * tax.value / 100 / 365, "usd", country, lang) : tax ? amount(tax.value, "pct", country, lang) : absent, year: tax?.year, href: indicatorUrl("taxShare", country.code), daily: !!taxesSameYear },
    { mark: indicatorMarks.interestLocal, label: pt ? "Juros públicos por dia" : "Public interest per day", value: interest ? amount(interest.value / 365, "local", country, lang) : absent, year: interest?.year, href: indicatorUrl("interestLocal", country.code), daily: true },
  ] : [];

  return (
    <>
      <SiteChrome t={t} locale={locale} onLocaleChange={changeLocale} />
      <main lang={pt ? "pt-BR" : "en"} dir="ltr" className="vi-tools-hub vi-global-panel">
        <section className="vi-tools-hero">
          <div className="vi-tools-wrap vi-tools-hero-grid">
            <div>
              <a className="global-panel-back" href={localizedPath("/ferramentas", locale)}>{pt ? "← Ferramentas" : "← Tools"}</a>
              <p className="vi-tools-kicker mt-4">{pt ? "Varejo Investidor · Dados por país" : "Varejo Investidor · Data by country"}</p>
              <h1>{pt ? "Painel Global" : "Global Dashboard"}</h1>
              <p className="vi-tools-intro">{pt ? "Explore a economia de cada país. Compare indicadores, entenda as contas públicas e abra a fonte de cada número." : "Explore each economy. Compare indicators, understand public finances and open the source behind each number."}</p>
              {country && <div className="global-panel-country-pick">
                <label htmlFor="global-country-select">{label}</label>
                <select id="global-country-select" value={country.code} onChange={e => choose(e.target.value)}>
                  {options.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
                </select>
              </div>}
              <div className="vi-tools-actions">
                <a className="vi-tools-button vi-tools-primary" href="#agora">{pt ? "Ver dados do país" : "View country data"}</a>
                <a className="vi-tools-button" href="#global-history" onClick={e=>jumpPanel(e,"history")}>{pt ? "Explorar gráficos" : "Explore charts"}</a>
                <a className="vi-tools-button" href="#global-compare" onClick={e=>jumpPanel(e,"compare")}>{pt ? "Comparar países" : "Compare countries"}</a>
              </div>
            </div>
            <GlobalCountryGlobe country={country?.code ?? "BRA"} availableCodes={codes} onCountryChange={choose} lang={lang} />
          </div>
        </section>
        <section className="vi-tools-wrap vi-tools-section" id="agora" aria-labelledby="global-panel-country">
          <div className="global-panel-heading">
            <div>
              <p className="vi-tools-kicker">{pt ? "Agora · Panorama por país" : "Now · Country overview"}</p>
              <h2 id="global-panel-country">{name || (pt ? "Panorama econômico" : "Economic overview")}</h2>
              {country?.capital && <p>{pt ? "Capital:" : "Capital:"} {country.capital}</p>}
            </div>
            <div className="global-panel-update" data-global-panel-status={snapshot.status} role="status">
              <strong>{snapshot.status === "delayed" ? (pt ? "Mostrando o último conjunto confirmado" : "Showing the last verified dataset") : snapshot.status === "current" ? (pt ? "Verificação diária" : "Daily source check") : (pt ? "Dados temporariamente indisponíveis" : "Data temporarily unavailable")}</strong>
              {snapshot.partial && <p>{pt ? "Cobertura parcial: só os indicadores confirmados são exibidos." : "Partial coverage: only verified indicators are shown."}</p>}
              {date && <p>{pt ? "Fontes consultadas em" : "Sources checked on"} <time dateTime={snapshot.checkedAt ?? undefined}>{date}</time>.</p>}
            </div>
          </div>
          {country ? <>
            <div className="vi-tools-grid global-panel-averages">
              {averages.map(({label,value,year,href,daily,mark}) => <article className="vi-tools-panel vi-tools-card" key={label}>
                <h3 className="global-panel-mark-title"><GlobalPanelMark kind={mark} compact /><span>{label}</span></h3><strong className="global-panel-value">{value}</strong>
                <p>{year ? `${daily ? (pt ? "Média estimada" : "Estimated average") : (pt ? "Referência" : "Reference year")} · ${year}` : (pt ? "Série sem observação disponível." : "No observation available for this series.")}</p>
                <a href={href} className="global-panel-source" target="_blank" rel="noopener noreferrer">{pt ? "Fonte ↗" : "Source ↗"}</a>
              </article>)}
            </div>
            <p className="global-panel-note">{pt ? "As médias dividem o valor anual por 365. Não são contadores ao vivo nem medições do dia. A estimativa de tributos exige PIB e percentual do mesmo ano." : "Averages divide annual values by 365. They are not live counters or daily observations. The tax estimate requires GDP and the tax share from the same year."}</p>
            <nav className="global-desk-nav" aria-label={pt ? "Nesta página" : "On this page"}>
              {tabs.map(([id,title])=><a href={`#global-${id}`} key={id} onClick={e=>jumpPanel(e,id)}>{title}</a>)}
            </nav>
            <div role="group" aria-label={pt ? "Painéis de dados" : "Data panels"} className="global-panel-tabs">
              {tabs.map(([id, title]) => (
                <button type="button" key={id} aria-pressed={tab === id} aria-controls="global-panel-detail" onClick={() => setTab(id)}>{title}</button>
              ))}
            </div>
            <div id="global-panel-detail" className="global-details-grid">
              {(["history","economy","fiscal","people","exterior","compare","ranking","sources"] as Tab[]).map((panel, index) => <section id={`global-${panel}`} className="global-detail-section" key={panel} data-panel={panel} data-active={tab === panel} aria-labelledby={`global-${panel}-title`}>
                <header className="global-detail-head">
                  <p className="vi-tools-kicker">{String(index+1).padStart(2,"0")} · {pt ? "Painel por país" : "Country dashboard"}</p>
                  <h2 id={`global-${panel}-title`} className="global-panel-mark-title"><GlobalPanelMark kind={panelMarks[panel]} /><span>{tabs.find(([id])=>id===panel)?.[1]}</span></h2>
                </header>
              {panel === "people" && <GlobalPanelContext country={country} lang={lang} mode="people" />}
              {panel === "exterior" && <GlobalPanelContext country={country} lang={lang} mode="exterior" />}
              {panel === "fiscal" && <GlobalFiscalScale country={country} lang={lang} />}
              {panel === "ranking" && <GlobalPanelRanking countries={countries} selected={country.code} name={c=>nameOf(c,lang,names)} lang={lang} onSelect={choose} />}
              {panel === "history" && (wide || tab === "history") && <>
                {comparator && <div className="vi-tools-panel global-panel-context-controls mb-4">
                  <label className="global-panel-history-toggle"><input type="checkbox" checked={historyCompare} onChange={e=>setHistoryCompare(e.target.checked)} />{pt ? "Comparar a evolução com outro país" : "Compare trends with another country"}</label>
                  {historyCompare && <div className="global-panel-country-pick">
                    <label htmlFor="global-history-peer">{pt ? "País de comparação" : "Comparison country"}</label>
                    <select id="global-history-peer" value={comparator.code} onChange={e=>setPeer(e.target.value)}>
                      {options.filter(o=>o.code!==country.code).map(({code,name:option})=><option key={code} value={code}>{option}</option>)}
                    </select>
                  </div>}
                </div>}
                <GlobalPanelHistory country={{code:country.code,name}} peer={historyCompare&&comparator ? {code:comparator.code,name:nameOf(comparator,lang,names)} : undefined} lang={lang} />
              </>}

              {(panel === "economy" || panel === "fiscal") && <div className="vi-tools-grid">
                {sectionMetrics[panel].map(key => {
                  const obs = country.metrics[key];
                  return <article className="vi-tools-panel vi-tools-card" key={key}>
                    <h3 className="global-panel-mark-title"><GlobalPanelMark kind={indicatorMarks[key]} compact /><span>{metrics[key][pt ? 0 : 1]}</span></h3>
                    <strong className="global-panel-value">{obs ? amount(obs.value, metrics[key][2], country, lang) : absent}</strong>
                    <p>{obs ? `${pt ? "Referência" : "Period"}: ${obs.year}` : (pt ? "A ausência não significa zero." : "Missing data does not mean zero.")}</p>
                    <a href={indicatorUrl(key, country.code)} className="global-panel-source" target="_blank" rel="noopener noreferrer">{pt ? "Banco Mundial ↗" : "World Bank ↗"}</a>
                  </article>;
                })}
                {panel === "economy" && country.exchangeRate ? <article className="vi-tools-panel vi-tools-card">
                  <h3 className="global-panel-mark-title"><GlobalPanelMark kind="liquidity" compact /><span>{pt ? "Câmbio de referência do euro" : "Euro reference exchange rate"}</span></h3>
                  <strong className="global-panel-value">€ 1 = {new Intl.NumberFormat(pt ? "pt-BR" : "en-US", { maximumFractionDigits: 4 }).format(country.exchangeRate.unitsPerEuro)} {country.currency}</strong>
                  <p>{country.exchangeRate.referenceDate}</p>
                  <a className="global-panel-source" href="https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html" target="_blank" rel="noopener noreferrer">BCE / ECB ↗</a>
                </article> : null}
              </div>}
              {panel === "compare" && comparator && <div className="vi-tools-panel global-panel-compare">
                <div className="global-panel-country-pick">
                  <label htmlFor="global-peer-select">{pt ? "Comparar com" : "Compare with"}</label>
                  <select id="global-peer-select" value={comparator.code} onChange={e => setPeer(e.target.value)}>
                    {options.filter(o=>o.code!==country.code).map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
                  </select>
                </div>
                <p className="global-panel-note">{pt ? "Confira o ano de referência de ambos. Os períodos e a cobertura fiscal podem variar entre países." : "Check reference years for both countries. Fiscal periods and coverage may differ."}</p>
                <dl>
                  {[...sectionMetrics.economy,"taxShare","centralDebt"].map((key) => {
                    const metric = key as GlobalPanelMetric;
                    return <div className="global-panel-compare-row" key={metric}>
                      <dt className="global-panel-mark-title"><GlobalPanelMark kind={indicatorMarks[metric]} compact /><a href={indicatorUrl(metric)} target="_blank" rel="noopener noreferrer">{metrics[metric][pt ? 0 : 1]}</a></dt>
                      {[country, comparator].map(c => {
                        const v=c.metrics[metric];
                        return <dd key={c.code}><span>{nameOf(c,lang,names)}</span><strong>{v ? amount(v.value,metrics[metric][2],c,lang) : absent}</strong>{v && <small>{v.year}</small>}</dd>;
                      })}
                    </div>;
                  })}
                </dl>
              </div>}
              {panel === "sources" && <div className="vi-tools-panel">
                <h3>{pt ? "Como os dados são verificados" : "How data is verified"}</h3>
                <p className="mt-3">{pt ? "Usamos o último valor disponível de cada série no Banco Mundial. As séries anuais são verificadas diariamente, mas só mudam quando a fonte publica ou revisa os números. A receita e os juros fiscais dependem do perímetro publicado. Não generalize para todo o setor público. Os gráficos históricos mostram dados anuais do Banco Mundial desde 2000, quando disponíveis. As abas de serviços e exterior mostram a última observação da série, sem imputar números nem inferir parceiros comerciais." : "We use the latest World Bank observation for each series. Annual series are checked daily but only change when the source publishes or revises a release. Fiscal coverage varies by country. Historical charts use World Bank annual series from 2000 where available. The services and external tabs use the latest observation without imputing missing values or identifying trade partners."}</p>
                <div className="vi-tools-actions">
                  <a className="vi-tools-button" href="https://data.worldbank.org/" target="_blank" rel="noopener noreferrer">{pt ? "Banco Mundial ↗" : "World Bank ↗"}</a>
                  <a className="vi-tools-button" href={localizedPath("/ferramentas/calendario-economico", locale)}>{pt ? "Calendário econômico" : "Economic calendar"}</a>
                </div>
              </div>}
              </section>)}
            </div>
          </> : <div className="vi-tools-panel">
            <p>{pt ? "Não foi possível verificar os dados agora. Nenhum valor indisponível é exibido como zero." : "The latest data could not be verified. Unavailable values are not shown as zero."}</p>
            <a className="vi-tools-button mt-4" href="https://data.worldbank.org/" target="_blank" rel="noopener noreferrer">{pt ? "Consultar a fonte ↗" : "Open source ↗"}</a>
          </div>}
        </section>
      </main>
      <SupportFooter t={t} locale={locale} onLocaleChange={changeLocale} />
    </>
  );
}
