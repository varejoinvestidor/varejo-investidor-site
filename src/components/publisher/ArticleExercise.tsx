import type { ReactNode } from "react";
import type { EditorialExercise } from "../../publisher/public/editorialExampleCatalog";
import { EditorialPetTip, type EditorialPet } from "./EditorialPetSprite";
import styles from "./ArticleExercise.module.css";

const copy = {
  pt: {lang:"pt-BR",example:"EXEMPLO",visual:"Leitura visual",scenario:"Teste de cenário",checkpoint:"Checagem de entendimento",
    correct:"Correto. ",review:"Reveja a hipótese. ",show:"Ver",assumptions:"premissas",points:"pontos de atenção",and:"e",assumptionsLabel:"Premissas:",pointsLabel:"Pontos de atenção"},
  en: {lang:"en",example:"EXAMPLE",visual:"Read the visual",scenario:"Test a scenario",checkpoint:"Check your understanding",
    correct:"Correct. ",review:"Take another look. ",show:"Show",assumptions:"assumptions",points:"key figures",and:"and",assumptionsLabel:"Assumptions:",pointsLabel:"Key figures"},
} as const;
const balances = [
  {day:"Dia 0", amount:300, detail:"Saldo disponível no início da simulação."},
  {day:"Dia 30", amount:120, detail:"Ainda há caixa, mas o saldo caiu R$ 180 mil desde o início."},
  {day:"Dia 60", amount:-20, detail:"Primeiro saldo negativo nos quatro pontos observados."},
  {day:"Dia 90", amount:-320, detail:"Sem novas entradas, o déficit chega a R$ 320 mil."},
] as const;

function balanceLabel(amount:number) {
  return `${amount < 0 ? "−" : "+"}R$ ${Math.abs(amount)} mil`;
}

function TreasuryBalance({name}:{name:string}) {
  const xs = [16,110,204,298] as const;
  const y = (amount:number) => 91 - amount * 0.22;
  const zeroX = xs[1] + (xs[2] - xs[1]) * (120/140);
  const positive = `M${xs[0]} ${y(300)}L${xs[1]} ${y(120)}L${zeroX} ${y(0)}`;
  const negative = `M${zeroX} ${y(0)}L${xs[2]} ${y(-20)}L${xs[3]} ${y(-320)}`;
  return <div className={styles.treasury} data-treasury-explorer>
    <h4>Sem novas entradas, o saldo já está negativo no dia 60</h4>
    <p className={styles.assumptions}>Simulação didática · saldo em milhares de reais · 0 a 90 dias.</p>
    <fieldset className={styles.timeline}>
      <legend>Escolha um dia para explorar o cenário</legend>
      <div className={styles.dayControls}>
        {balances.map(({day,amount},i)=><label key={day}>
          <input type="radio" name={name} value={String(i)} defaultChecked={i===2}/>
          <span><strong>{day}</strong><small>{balanceLabel(amount)}</small></span>
        </label>)}
      </div>
      <figure className={styles.treasuryFigure}>
        <svg className={styles.chart} viewBox="0 0 320 180" aria-hidden="true">
          <line x1="12" x2="309" y1={y(0)} y2={y(0)} className={styles.zeroLine}/>
          <text x="12" y={y(0)-7}>Saldo zero</text>
          <path d={positive} className={styles.aboveLine}/>
          <path d={negative} className={styles.belowLine}/>
          {balances.map(({day,amount},i)=><g key={day} data-point={i} data-deficit={amount<0||undefined}>
            <line x1={xs[i]} x2={xs[i]} y1={y(amount)} y2="165" className={styles.guideLine}/>
            <circle cx={xs[i]} cy={y(amount)} r="9" className={styles.halo}/>
            <circle cx={xs[i]} cy={y(amount)} r="4.5" className={styles.point}/>
            <text x={xs[i]} y={y(amount) + (i===2?20:-10)} textAnchor={i===0?"start":i===3?"end":"middle"} className={styles.chartValue}>{balanceLabel(amount)}</text>
          </g>)}
        </svg>
        <figcaption>
          {balances.map(({day,detail,amount},i)=><p key={day} className={styles.pointNote} data-note={i}><strong>{day} · {balanceLabel(amount)}.</strong> {detail}</p>)}
          <small className={styles.assumptions}>Os pontos são observações da simulação; as linhas apenas os conectam.</small>
        </figcaption>
      </figure>
    </fieldset>
    <details className={styles.context}>
      <summary>Ver os quatro saldos em tabela</summary>
      <table>
        <caption>Simulação de caixa sem novas entradas</caption>
        <thead><tr><th scope="col">Prazo</th><th scope="col">Saldo</th></tr></thead>
        <tbody>{balances.map(({day,amount})=><tr key={day}><th scope="row">{day}</th><td>{balanceLabel(amount)}</td></tr>)}</tbody>
      </table>
    </details>
  </div>;
}

const hints = {
  lobo:{heading:"Ver a dica do Lobo",text:"A dívida em dólares não muda. Multiplique os mesmos US$ 10 mil por cada taxa em reais por dólar e subtraia o custo inicial do custo final."},
  formiga:{heading:"Ver a dica da Formiga",text:"Converta os anos em meses e multiplique pelo aporte de R$ 300. O exercício compara apenas o total contribuído, sem somar rendimentos."},
} as const;
function EnglishVisual({slug}:{slug?:string}) {
  const data = slug === "the-architecture-of-a-multi-family-office" ? {
    label:"Three specialist roles around one family",headers:["Role","Decision it informs"],rows:[
      ["Custody","Where assets are held and who can move them"],
      ["Investment","How capital is allocated within agreed limits"],
      ["Succession","Who can exercise authority when ownership changes"],
    ],
  } : slug === "forex-the-currency-market-and-the-invisible-dispute-between-economies" ? {
    label:"EUR/USD | fictional quotes",headers:["Quote","US dollars for one euro"],rows:[
      ["Earlier","1.10"],["Later","1.12"],
    ],
  } : slug === "dollar-cycle-understand-how-it-works" ? {
    label:"Three channels that can affect the dollar",headers:["Channel","What to compare"],rows:[
      ["Relative rates","Yields on comparable assets across markets"],
      ["Dollar liquidity","The availability and cost of dollar funding"],
      ["Trade flows","Demand for dollars to settle transactions"],
    ],
  } : slug === "the-cost-of-rushing-investments" ? {
    label:"How urgency changes a decision",headers:["Step","What changes"],rows:[
      ["Deadline","Less time to verify the terms and alternatives"],
      ["Commitment","Cash set aside for other costs may be tied up"],
      ["Consequence","Less cash is available if something goes wrong"],
    ],
  } : undefined;
  if (!data) return null;
  return <div className={styles.context} data-english-exercise-visual>
    <table><caption>{data.label}</caption>
      <thead><tr>{data.headers.map(h=><th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{data.rows.map(([label,value])=><tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}</tbody>
    </table>
  </div>;
}
export function ArticleExercise({exercise,index,treasuryBalance=false,pet,map,language="pt",articleSlug}:{exercise:EditorialExercise;index:number;language?:string;articleSlug?:string;treasuryBalance?:boolean;pet?:Exclude<EditorialPet,"harpia">;map?:ReactNode}) {
  const section = `vi-exercise-${index + 1}`;
  const ui = copy[language === "en" ? "en" : "pt"];
  return <div role="region" aria-labelledby={section} className={styles.exercise} lang={ui.lang} data-article-exercise={exercise.kind}>
    <small className={styles.eyebrow}>{ui.example} {String(index+1).padStart(2,"0")} · {ui[exercise.kind]}</small>
    <h3 id={section}>{exercise.title}</h3>
    {map ?? (language === "en" && exercise.kind === "visual" ? <EnglishVisual slug={articleSlug}/> : null)}
    <fieldset className={styles.comparison}>
      <legend>{exercise.prompt}</legend>
      <div className={styles.choices}>
        {exercise.options.map((option,i)=><div key={option.label} className={styles.option}>
          <label>
            <input type="radio" name={section} value={i === 0 ? "A" : "B"}/>
            <span aria-hidden="true" className={styles.letter}>{i===0?"A":"B"}</span>
            <span>{option.label}</span>
          </label>
          <p className={styles.feedback} aria-live="polite" data-answer={option.correct?"correct":"review"}>
            <strong>{option.correct?ui.correct:ui.review}</strong>{option.feedback}
          </p>
        </div>)}
      </div>
    </fieldset>
    {exercise.metrics.length || exercise.assumptions ? (
      <details className={styles.context} data-exercise-context>
        <summary>{ui.show} {exercise.assumptions && exercise.metrics.length ? `${ui.assumptions} ${ui.and} ${ui.points}` : exercise.assumptions ? ui.assumptions : ui.points}</summary>
        {exercise.metrics.length ? <ul aria-label={ui.pointsLabel}>{exercise.metrics.map(metric=><li key={metric}>{metric}</li>)}</ul> : null}
        {exercise.assumptions ? <p className={styles.assumptions}><strong>{ui.assumptionsLabel}</strong> {exercise.assumptions}</p> : null}
      </details>
    ) : null}
    {pet ? <EditorialPetTip pet={pet} {...hints[pet]}/> : null}
    {treasuryBalance ? <TreasuryBalance name={`${section}-treasury`} /> : null}
  </div>;
}
