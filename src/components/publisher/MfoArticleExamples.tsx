"use client";

import { useId, useState } from "react";
import type { ExampleKind } from "../../publisher/public/editorialTrio";
import { layers } from "../../publisher/public/mfoExampleData";
import styles from "./MfoArticleExamples.module.css";

const reais = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
export function MfoArticleExample({ kind }: { kind: ExampleKind }) {
  if (kind === "mfo-layers") return <Layers />;
  if (kind === "mfo-liquidity") return <Liquidity />;
  return <Cost />;
}

function Layers() {
  const id = useId();
  const [active, setActive] = useState<number | null>(0);
  return <div role="region" className={styles.panel} aria-labelledby={id} data-editorial-example="mfo-layers">
    <small>EXEMPLO 01 · ARQUITETURA PATRIMONIAL</small>
    <h3 id={id}>Sete camadas de um Multi Family Office</h3>
    <p>Explore do chão ao topo. Cada camada apresenta uma pergunta e uma ação concreta para o conselho familiar.</p>
    <div className={styles.grid}>
      <figure>
        <svg viewBox="0 0 354 273" aria-hidden="true">
          {layers.map(([name], i) => {
            const y = 242 - i * 34, x = 27 + i * 15, w = 285 - i * 30;
            return <g key={name} data-active={active === i} onClick={() => {
              const panel = document.getElementById(`${id}-layer-${i}`) as HTMLDetailsElement | null;
              if (panel) { panel.open = true; panel.querySelector("summary")?.focus({preventScroll:true}); }
            }}>
              <path className={styles.top} d={`M${x} ${y}l17 -10h${w}l-17 10z`} />
              <path className={styles.side} d={`M${x+w} ${y}l17 -10v24l-17 10z`} />
              <rect className={styles.front} x={x} y={y} width={w} height="24" />
              <text x={x+w/2} y={y+16} textAnchor="middle">{String(i+1).padStart(2,"0")}</text>
            </g>;
          })}
        </svg>
        <figcaption>Diagrama conceitual. Os andares não representam valores nem proporções.</figcaption>
      </figure>
      <div>{layers.map(([name, question, action], i) =>
        <details key={name} id={`${id}-layer-${i}`} name={id} open={i === 0 || undefined} onToggle={event => {
          if (event.currentTarget.open) setActive(i);
          else setActive(previous => previous === i ? null : previous);
        }}>
          <summary>{String(i + 1).padStart(2, "0")} · {name}</summary>
          <p><strong>Pergunta:</strong> {question}</p>
          <p><strong>Ação:</strong> {action}</p>
        </details>
      )}</div>
    </div>
  </div>;
}

function Liquidity() {
  const id = useId();
  const [months, setMonths] = useState(3);
  const balance = 600_000 - months * 100_000;
  const result = balance < 0 ? `Déficit de ${reais.format(-balance)}. O primeiro mês com saldo negativo é o 7º.`
    : balance === 0 ? "O caixa chega a zero no 6º mês. A próxima obrigação não está coberta."
    : `${reais.format(balance)} restantes. Sem saldo negativo neste intervalo.`;
  return <div role="region" className={styles.panel} aria-labelledby={id} data-editorial-example="mfo-liquidity">
    <small>EXEMPLO 02 · RISCO DE CONCENTRAÇÃO</small>
    <h3 id={id}>Se os dividendos atrasarem, quanto tempo o caixa aguenta?</h3>
    <p>Uma família empresária fictícia começa com R$ 600 mil em caixa e tem compromissos de R$ 100 mil ao mês. Sem novas entradas, cada mês reduz o caixa pelo mesmo valor.</p>
    <label htmlFor={`${id}-months`}>Meses sem receber dividendos: {months}</label>
    <input id={`${id}-months`} type="range" min="0" max="9" step="1" value={months} onChange={e => setMonths(e.currentTarget.valueAsNumber)} />
    <output aria-live="polite" htmlFor={`${id}-months`}>{result}</output>
    <p className={styles.note}>Simulação didática em reais, sem rendimentos, inflação ou gastos inesperados.</p>
    <noscript><p>Em 3 meses, restam R$ 300 mil. No 6º mês, o saldo vai a zero. No 7º mês, faltam R$ 100 mil.</p></noscript>
  </div>;
}

function Cost() {
  const id = useId();
  const [families, setFamilies] = useState(3);
  const shared = 300_000 / families + 50_000;
  return <div role="region" className={styles.panel} aria-labelledby={id} data-editorial-example="mfo-shared-cost">
    <small>EXEMPLO 03 · ECONOMIA DA ESTRUTURA</small>
    <h3 id={id}>O que pode ser compartilhado sem misturar patrimônios?</h3>
    <p>Neste exemplo fictício, uma estrutura dedicada custa R$ 300 mil por ano. No modelo compartilhado, as famílias dividem esse custo fixo igualmente e pagam R$ 50 mil cada por trabalho individual.</p>
    <label htmlFor={`${id}-families`}>Famílias que dividem a estrutura</label>
    <select id={`${id}-families`} value={families} onChange={e => setFamilies(Number(e.currentTarget.value))}>
      {[2,3,4,5].map(n => <option key={n}>{n}</option>)}
    </select>
    <label htmlFor={`${id}-dedicated`}>Estrutura dedicada: R$ 300 mil/ano</label>
    <meter id={`${id}-dedicated`} min="0" max="300000" value={300000} />
    <label htmlFor={`${id}-shared`}>Compartilhada: {reais.format(shared)}/ano por família</label>
    <meter id={`${id}-shared`} min="0" max="300000" value={shared} />
    <output aria-live="polite" htmlFor={`${id}-families`}>Neste cenário, o custo anual por família é {reais.format(300_000 - shared)} menor.</output>
    <p className={styles.note}>Valores ilustrativos, não cotações. A conta não considera serviços adicionais, impostos nem diferenças de escopo.</p>
    <noscript><p>Custo compartilhado por família ao ano: R$ 200 mil com 2 famílias, R$ 150 mil com 3, R$ 125 mil com 4 e R$ 110 mil com 5.</p></noscript>
  </div>;
}
