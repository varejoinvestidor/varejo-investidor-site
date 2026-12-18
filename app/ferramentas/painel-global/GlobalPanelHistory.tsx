"use client";

import { panelText, panelIntl, type PanelLanguage } from "./rolloutCopy";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { globalPanelIndicators, type GlobalPanelMetric, type GlobalPanelObservation } from "../../../src/data/globalCountryPanelTypes";
import styles from "./global-panel-history.module.css";

type Country = {code: string; name: string};
type Series = Partial<Record<GlobalPanelMetric, GlobalPanelObservation[]>>;
type History = {country: string; checkedAt: string; series: Series};
type RequestState = {code: string; data?: History; error?: boolean};
type Lang = PanelLanguage;

const metrics: Record<GlobalPanelMetric, [string, string, "usd" | "local" | "pct" | "count"]> = {
  gdp: ["PIB nominal (US$)", "Nominal GDP (US$)", "usd"],
  gdpLocal: ["PIB nominal em moeda local", "Nominal GDP in local currency", "local"],
  gdpGrowth: ["Crescimento real do PIB", "Real GDP growth", "pct"],
  population: ["População", "Population", "count"],
  inflation: ["Inflação ao consumidor", "Consumer inflation", "pct"],
  unemployment: ["Desemprego (estimativa OIT)", "Unemployment (ILO estimate)", "pct"],
  taxShare: ["Receita tributária (% do PIB)", "Tax revenue (% of GDP)", "pct"],
  interestLocal: ["Juros pagos pelo governo (moeda local)", "Government interest payments (local currency)", "local"],
  centralDebt: ["Dívida do governo central (% do PIB)", "Central government debt (% of GDP)", "pct"],
};

const localMoney = new Set<GlobalPanelMetric>(["gdpLocal", "interestLocal"]);
const periods = [5, 10, 25] as const;

function useHistory(code?: string) {
  const [state, setState] = useState<RequestState>();
  useEffect(() => {
    if (!code) return;
    const controller = new AbortController();
    fetch(`/api/public/painel-global/historico?pais=${encodeURIComponent(code)}`, {signal: controller.signal})
      .then(async (response) => {
        if (!response.ok) throw new Error(String(response.status));
        const data = await response.json() as History;
        if (!data || data.country !== code || !data.series || typeof data.series !== "object") throw new Error("Invalid history");
        if (!controller.signal.aborted) setState({code, data});
      })
      .catch(() => { if (!controller.signal.aborted) setState({code, error: true}); });
    return () => controller.abort();
  }, [code]);
  return code && state?.code === code ? state : undefined;
}

function observations(series: Series | undefined, metric: GlobalPanelMetric) {
  const data = series?.[metric];
  if (!Array.isArray(data)) return [];
  const unique = new Map<number, number>();
  for (const item of data) {
    if (item && Number.isInteger(item.year) && item.year >= 1900 && item.year <= new Date().getUTCFullYear() && Number.isFinite(item.value)) {
      unique.set(item.year, item.value);
    }
  }
  return Array.from(unique, ([year, value]) => ({year, value})).sort((a,b) => a.year - b.year);
}

function pathThrough(points: GlobalPanelObservation[], x: (year: number) => number, y: (value: number) => number) {
  return points.map(({year, value}, i) => `${i && year - points[i - 1].year === 1 ? "L" : "M"}${x(year)},${y(value)}`).join(" ");
}

function niceAxis(values: number[]) {
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const pad = rawMin === rawMax ? Math.abs(rawMin) * .05 || 1 : 0;
  const low = rawMin - pad;
  const high = rawMax + pad;
  const stepGuess = (high - low) / 4;
  const magnitude = 10 ** Math.floor(Math.log10(stepGuess));
  const normalized = stepGuess / magnitude;
  const step = (normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 2.5 ? 2.5 : normalized <= 5 ? 5 : 10) * magnitude;
  const first = Math.floor(low / step);
  const last = Math.ceil(high / step);
  return {min: first * step, max: last * step, ticks: Array.from({length: last - first + 1}, (_, i) => (first + i) * step)};
}

export function GlobalPanelHistory({country, peer, lang}: {country: Country; peer?: Country; lang: Lang}) {
  const [metric, setMetric] = useState<GlobalPanelMetric>("gdpGrowth");
  const [period, setPeriod] = useState<(typeof periods)[number]>(10);
  const [width, setWidth] = useState(570);
  const chartRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const local = localMoney.has(metric);
  const compare = peer?.code !== country.code ? peer : undefined;
  const peerShown = local ? undefined : compare;
  const mainState = useHistory(country.code);
  const peerState = useHistory(compare?.code);
  const locale = panelIntl[lang];
  const label = panelText(lang, metrics[metric][0], metrics[metric][1]);
  const kind = metrics[metric][2];
  const rawMain = useMemo(() => observations(mainState?.data?.series, metric), [mainState, metric]);
  const rawPeer = useMemo(() => local ? [] : observations(peerState?.data?.series, metric), [peerState, metric, local]);

  useEffect(() => {
    const element = chartRef.current;
    if (!element) return;
    const update = () => {
      const size = Math.max(260, Math.round(element.clientWidth));
      setWidth((previous) => previous === size ? previous : size);
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const end = Math.max(rawMain.at(-1)?.year ?? 0, rawPeer.at(-1)?.year ?? 0);
  const start = end - period + 1;
  const main = rawMain.filter(point => point.year >= start);
  const other = rawPeer.filter(point => point.year >= start);
  const mainByYear = new Map(main.map(({year, value}) => [year, value]));
  const peerByYear = new Map(other.map(({year, value}) => [year, value]));
  const axis = end ? niceAxis([...main, ...other].map(({value}) => value)) : null;
  const H = 238, L = Math.min(115, Math.max(67, width * .16)), R = width - 18, T = 18, B = H - 35;
  const x = (year: number) => L + (year - start) / (end - start) * (R - L);
  const y = (value: number) => axis ? B - (value - axis.min) / (axis.max - axis.min) * (B - T) : B;
  const xTicks = [...new Set([start, ...(width > 365 ? [start + Math.round((period - 1) / 4), start + Math.round((period - 1) / 2), start + Math.round(3 * (period - 1) / 4)] : [start + Math.round((period - 1) / 2)]), end])];
  const number = new Intl.NumberFormat(locale, {maximumFractionDigits: kind === "count" ? 0 : 6});
  const compact = new Intl.NumberFormat(locale, {notation: "compact", maximumFractionDigits: 2});
  const pct = (value: number, digits: number) => new Intl.NumberFormat(locale, {style: "percent", maximumFractionDigits: digits}).format(value / 100);
  const format = (value: number, short = false) => {
    if (kind === "pct") return pct(value, short ? 3 : 6);
    const formatted = short ? compact.format(value) : number.format(value);
    return kind === "usd" && !short ? `US$ ${formatted}` : formatted;
  };
  const countryStatus = (item: Country, state: RequestState | undefined, points: GlobalPanelObservation[]) => state?.error
    ? panelText(lang, "Não foi possível carregar a série de {name}.", "Could not load the series for {name}.").replace("{name}", item.name)
    : !state ? panelText(lang, "Carregando a série de {name}…", "Loading the series for {name}…").replace("{name}", item.name)
      : !points.length ? panelText(lang, "Sem observações para {name} no período selecionado.", "No observations for {name} in the selected period.").replace("{name}", item.name)
        : "";
  const missing = panelText(lang, "Sem dado", "Not reported");

  return <section aria-labelledby={`${id}-heading`} className={styles.panel}>
    <header className={styles.heading}>
      <div>
        <p className={styles.kicker}>{panelText(lang, "SÉRIES ANUAIS", "ANNUAL SERIES")}</p>
        <h3 id={`${id}-heading`}>{panelText(lang, "Histórico dos indicadores", "Indicator history")}</h3>
      </div>
      <a href={`https://data.worldbank.org/indicator/${globalPanelIndicators[metric]}?locations=${[country.code, peerShown?.code].filter(Boolean).join("-")}`} target="_blank" rel="noopener noreferrer">{panelText(lang, "Fonte: Banco Mundial ↗", "Source: World Bank ↗")}</a>
    </header>
    <div className={styles.controls}>
      <label>{panelText(lang, "Indicador", "Indicator")}
        <select value={metric} onChange={(event) => setMetric(event.target.value as GlobalPanelMetric)}>
          {(Object.keys(metrics) as GlobalPanelMetric[]).map((key) => <option key={key} value={key}>{panelText(lang, metrics[key][0], metrics[key][1])}</option>)}
        </select>
      </label>
      <label>{panelText(lang, "Período", "Period")}
        <select value={period} onChange={(event) => setPeriod(Number(event.target.value) as typeof period)}>
          {periods.map((years) => <option key={years} value={years}>{years} {panelText(lang, "anos", "years")}</option>)}
        </select>
      </label>
    </div>
    <div className={styles.legend}>
      <span><i aria-hidden="true" />{country.name}</span>
      {peerShown && <span><i className={styles.dashedSample} aria-hidden="true" />{peerShown.name}</span>}
    </div>
    <div role="status" className={styles.status}>
      {countryStatus(country, mainState, main)}
      {peerShown && <p>{countryStatus(peerShown, peerState, other)}</p>}
    </div>
    {compare && local && <p className={styles.note}>{panelText(lang, "Séries em moedas locais não são comparadas no mesmo eixo.", "Local currency series aren't compared on the same axis.")}</p>}
    <div ref={chartRef} className={styles.chart}>
      {!!axis && <svg width="100%" height={H} viewBox={`0 0 ${width} ${H}`} role="img" aria-labelledby={`${id}-graph-title ${id}-graph-description`}>
        <title id={`${id}-graph-title`}>{label} · {start}–{end}</title>
        <desc id={`${id}-graph-description`}>{panelText(lang, "As linhas são interrompidas nos anos sem dado. Valores disponíveis na tabela abaixo.", "Lines break in years with no observations. Values are available in the table below.")}</desc>
        {axis.ticks.map((tick) => <g key={tick}>
          <line x1={L} x2={R} y1={y(tick)} y2={y(tick)} className={tick === 0 ? styles.zero : styles.grid} />
          <text x={L - 7} y={y(tick)} textAnchor="end" dominantBaseline="middle">{format(tick, true)}</text>
        </g>)}
        {xTicks.map((year) => <text x={x(year)} y={H - 13} key={year} textAnchor={year === end ? "end" : year === start ? "start" : "middle"}>{year}</text>)}
        {[main, other].map((points, i) => <g key={i} className={i ? styles.peerSeries : styles.mainSeries}>
          <path d={pathThrough(points, x, y)} className={styles.line} />
          {points.map(({year, value}) => i ? <rect key={year} x={x(year) - 2.4} y={y(value) - 2.4} width="4.8" height="4.8" rx=".6" /> : <circle key={year} cx={x(year)} cy={y(value)} r="2.7" />)}
        </g>)}
      </svg>}
    </div>
    {!!axis && <>
      <p className={styles.note}>{panelText(lang, "O intervalo termina no ano mais recente com dado entre as séries exibidas; as lacunas não são preenchidas.", "The window ends in the latest year with data among displayed series; gaps are not filled.")}</p>
      <details className={styles.details}>
        <summary>{panelText(lang, "Ver valores por ano", "See values by year")}</summary>
        <div className={styles.tableScroll} tabIndex={0} role="region" aria-label={panelText(lang, "Tabela de valores por ano", "Table of annual values")}>
          <table>
            <caption>{label} · {start}–{end}</caption>
            <thead><tr><th scope="col">{panelText(lang, "Ano", "Year")}</th><th scope="col">{country.name}</th>{peerShown && <th scope="col">{peerShown.name}</th>}</tr></thead>
            <tbody>{Array.from({length: period}, (_, i) => end - i).map((year) => <tr key={year}>
              <th scope="row">{year}</th>
              <td>{mainByYear.has(year) ? format(mainByYear.get(year)!) : mainState?.data ? missing : "—"}</td>
              {peerShown && <td>{peerByYear.has(year) ? format(peerByYear.get(year)!) : peerState?.data ? missing : "—"}</td>}
            </tr>)}</tbody>
          </table>
        </div>
      </details>
    </>}
  </section>;
}
