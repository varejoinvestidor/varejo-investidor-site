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
  {day:"D0", amount:"+R$ 300 mil", x:52, y:25},
  {day:"D30", amount:"+R$ 120 mil", x:164, y:66},
  {day:"D60", amount:"−R$ 20 mil", x:276, y:98},
  {day:"D90", amount:"−R$ 320 mil", x:388, y:166},
] as const;

function TreasuryBalance({name}:{name:string}) {
  return <div className={styles.treasury} data-treasury-explorer>
    <fieldset className={styles.timeline}>
      <legend>Sem novas entradas</legend>
      <p className={styles.assumptions}>Escolha um dia para destacar o saldo no gráfico.</p>
      <div className={styles.dayControls}>
        {balances.map(({day,amount},i)=><label key={day}>
          <input type="radio" name={name} value={String(i)} defaultChecked={i===0}/>
          <span><strong>{day}</strong><small>{amount}</small></span>
        </label>)}
      </div>
      <svg className={styles.chart} viewBox="0 0 440 193" aria-hidden="true">
        <line x1="48" x2="394" y1="93.5" y2="93.5" className={styles.zeroLine}/>
        <text x="40" y="93.5" textAnchor="end" dominantBaseline="central">zero</text>
        <path d="M52 25L164 66L260 93.5" className={styles.aboveLine}/>
        <path d="M260 93.5L276 98L388 166" className={styles.belowLine}/>
        {balances.map(({day,x,y},i)=><g key={day} data-point={i} data-deficit={i>=2||undefined}>
          <line x1={x} x2={x} y1={y} y2="178" className={styles.guideLine}/>
          <circle cx={x} cy={y} r="10" className={styles.halo}/>
          <circle cx={x} cy={y} r="5" className={styles.point}/>
        </g>)}
      </svg>
    </fieldset>
    <details className={styles.context}>
      <summary>Ver os quatro saldos em tabela</summary>
      <table>
        <caption>Sem novas entradas</caption>
        <thead><tr><th scope="col">Prazo</th><th scope="col">Saldo</th></tr></thead>
        <tbody>{balances.map(({day,amount})=><tr key={day}><th scope="row">{day}</th><td>{amount}</td></tr>)}</tbody>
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
