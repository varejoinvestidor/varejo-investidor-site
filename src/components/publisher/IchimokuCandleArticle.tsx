"use client";

import { useEffect, useId, useState } from "react";
import { candlesByScenario, ichimokuExampleValid, visibleCandles, type CandlePoint, type Scenario } from "../../publisher/public/ichimokuCandleModel";
import styles from "./IchimokuCandleArticle.module.css";
import { IchimokuCandleExercises } from "./IchimokuCandleExercises";

const copy = {
  aligned: {
    label: "Acima da nuvem",
    title: "Candles acima da nuvem",
    description: "24 candles fictícios. O fechamento fica acima da nuvem; Tenkan e Kijun sobem ao longo da janela.",
    reading: "As relações apontam na mesma direção",
    takeaway: "Preço acima da nuvem, Tenkan e Kijun ascendentes e Chikou acima do preço histórico neste exemplo. É uma leitura mais coerente, não uma garantia de alta.",
  },
  inside: {
    label: "Dentro da nuvem",
    title: "Candles dentro da nuvem",
    description: "24 candles fictícios. O fechamento oscila dentro da nuvem e Tenkan e Kijun se cruzam repetidamente.",
    reading: "Um cruzamento não resolve a dúvida",
    takeaway: "O preço oscila dentro da nuvem. Tenkan e Kijun se cruzam repetidamente, e a Chikou encontra resistência histórica neste exemplo. O conjunto não dá a mesma clareza de direção.",
  },
} as const;
const scenarios = ["aligned", "inside"] as const;
const fields = [["Abertura", "open"], ["Máxima", "high"], ["Mínima", "low"], ["Fechamento", "close"]] as const;
const format = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const candleNumber = (n: number) => String(n + 1).padStart(2, "0");
const x = (i: number) => 29 + i * 19.9;
const y = (value: number) => 258 - (value - 106) * 12.7;
const d = (v: number) => v.toFixed(2);
const xy = (x: number, y: number) => `${d(x)} ${d(y)}`;
type Lines = "tenkan" | "kijun" | "spanA" | "spanB";
function line(rows: CandlePoint[], key: Lines, step = false) {
  return rows.map((r, i) => !i ? `M${xy(x(i), y(r[key]))}` : step ? `H${d(x(i))}V${d(y(r[key]))}` : `L${xy(x(i), y(r[key]))}`).join("");
}
function cloud(rows: CandlePoint[]) {
  const points = rows.map((r, i) => xy(x(i), y(r.spanA)));
  const reverse = rows.map((r, i) => xy(x(i), y(r.spanB))).reverse();
  return `M${[...points, ...reverse].join("L")}Z`;
}

export function IchimokuCandleArticle() {
  const id = useId();
  const [scenario, setScenario] = useState<Scenario>("aligned");
  const [index, setIndex] = useState(visibleCandles - 1);
  const [editable, setEditable] = useState(false);
  useEffect(() => { setEditable(true); }, []);
  if (!ichimokuExampleValid) return null;
  const current = copy[scenario], rows = candlesByScenario[scenario], selected = rows[index];
  const red = scenario === "aligned";
  const select = (next: number) => { if (next >= 0 && next < visibleCandles) setIndex(next); };
  return (<>
    <div className={styles.frame} data-ichimoku-candles role="region" aria-labelledby={`${id}-title`} lang="pt-BR">
      <p className={styles.kicker}>Exemplo 01 · Laboratório Lobo <span>Simulação didática</span></p>
      <h3 id={`${id}-title`}>Mesmas linhas. Leituras diferentes.</h3>
      <p>Alterne entre os dois casos da seção. Repare na posição do preço em relação à nuvem. Toque num candle para ver abertura, máxima, mínima e fechamento.</p>
      <fieldset className={styles.modes} hidden={!editable}>
        <legend>Cenário no gráfico</legend>
        <div>{scenarios.map((s) => (
          <label key={s}>
            <input type="radio" name={`${id}-mode`} checked={scenario === s} onChange={() => { setScenario(s); setIndex(visibleCandles - 1); }} />
            {copy[s].label}
          </label>
        ))}</div>
      </fieldset>
      <figure className={styles.graph}>
        <svg viewBox="0 0 558 295" role="img" aria-labelledby={`${id}-graph ${id}-description`}>
          <title id={`${id}-graph`}>{current.title}</title><desc id={`${id}-description`}>{current.description}</desc>
          <defs>
            <linearGradient id={`${id}-front`} x2="0%" y2="100%">
              <stop stopColor={red ? "#d398a6" : "#95b5d8"} stopOpacity=".65" />
              <stop offset="1" stopColor={red ? "#f0d5dc" : "#d9e8f8"} stopOpacity=".77" />
            </linearGradient>
            <linearGradient id={`${id}-back`} x2="0%" y2="100%">
              <stop stopColor={red ? "#a6415a" : "#254d7a"} stopOpacity=".38" />
              <stop offset="1" stopColor={red ? "#c97d91" : "#779bc3"} stopOpacity=".28" />
            </linearGradient>
          </defs>
          <rect x="20" y="20" width="484" height="238" rx="3" className={styles.plot} />
          <g className={styles.axis}>
            {[108,112,116,120,124].map((v) => <g key={v}><path d={`M20 ${d(y(v))}H504`} /><text x="519" y={y(v) + 4}>{v}</text></g>)}
            {[0,7,15,23].map((i) => <g key={i}><path className={styles.vertical} d={`M${d(x(i))} 20V258`} /><text x={x(i)} y="282" textAnchor="middle">{candleNumber(i)}</text></g>)}
          </g>
          <path d={cloud(rows)} fill={`url(#${id}-back)`} transform="translate(7,-7)" />
          <path d={cloud(rows)} fill={`url(#${id}-front)`} />
          <path d={line(rows,"spanA")} className={styles.span} />
          <path d={line(rows,"spanB")} className={`${styles.span} ${styles.spanB}`} />
          <path d={line(rows,"kijun",true)} className={styles.kijun} />
          <path d={line(rows,"tenkan",true)} className={styles.tenkan} />
          <path d={`M${d(x(index))} 20V258`} className={styles.tracking} />
          {rows.map((r, i) => {
            const mid = x(i), top = Math.min(y(r.open), y(r.close)), height = Math.max(1.8, Math.abs(y(r.open) - y(r.close)));
            return (
              <g key={i} data-ohlc-candle={i + 1} data-up={r.close >= r.open || undefined}>
                <path className={styles.wick} d={`M${xy(mid, y(r.high))}V${d(y(r.low))}`} />
                <path className={styles.bevel} d={`M${xy(mid + 4.6,top)}l2.2 -1.8v${d(height)}l-2.2 1.8ZM${xy(mid - 4.6,top)}l2.2 -1.8h9.2l-2.2 1.8Z`} />
                <rect className={styles.body} x={mid - 4.6} y={top} width="9.2" height={height} rx=".6" />
                {editable && <rect className={styles.hit} x={mid - 9.95} y="20" width="19.9" height="239" fill="transparent" onClick={() => select(i)} />}
              </g>
            );
          })}
        </svg>
        <figcaption>
          <ul className={styles.legend}>
            <li><i aria-hidden="true" data-legend="up" />Candle de alta</li>
            <li><i aria-hidden="true" data-legend="down" />Candle de baixa</li>
            <li><i aria-hidden="true" data-legend="tenkan" />Tenkan</li>
            <li><i aria-hidden="true" data-legend="kijun" />Kijun</li>
            <li><i aria-hidden="true" data-legend="cloud" />Nuvem</li>
          </ul>
          <p>Série sintética, sem cotação real. Nuvem calculada com períodos 9/26/52 e deslocamento de 26 candles. A Chikou é descrita no texto.</p>
        </figcaption>
      </figure>
      <div className={styles.candle}>
        <div className={styles.buttons} hidden={!editable}>
          <button type="button" aria-disabled={index === 0} onClick={() => select(index - 1)}>Anterior</button>
          <button type="button" aria-disabled={index === visibleCandles - 1} onClick={() => select(index + 1)}>Próximo</button>
        </div>
        <div role="status" aria-atomic="true">
          <h4>Candle {candleNumber(index)} de {visibleCandles}</h4>
          <dl>{fields.map(([label, key]) => <div key={key}><dt>{label}</dt><dd data-ohlc={key}>{format.format(selected[key])}</dd></div>)}</dl>
          <p>{selected.close > selected.open ? "Candle de alta: fechou acima da abertura." : selected.close < selected.open ? "Candle de baixa: fechou abaixo da abertura." : "Abertura e fechamento no mesmo nível."}</p>
        </div>
      </div>
      <div className={styles.reading} role="status" aria-atomic="true">
        <strong>{current.reading}</strong><p>{current.takeaway}</p>
      </div>
      <details className={styles.fallback}><summary>Consultar os dois casos em texto</summary><dl>{scenarios.map((s) => (
        <div key={s}><dt>{copy[s].label}</dt><dd>{copy[s].takeaway}</dd></div>
      ))}</dl></details>
    </div>
    <IchimokuCandleExercises />
  </>);
}
