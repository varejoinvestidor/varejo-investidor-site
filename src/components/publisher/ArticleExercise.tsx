import type { ReactNode } from "react";
import type { EditorialExercise } from "../../publisher/public/editorialExampleCatalog";
import { EditorialPetTip, type EditorialPet } from "./EditorialPetSprite";
import styles from "./ArticleExercise.module.css";

const concepts = {visual:"Leitura visual",scenario:"Teste de cenário",checkpoint:"Checagem de entendimento"} as const;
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
export function ArticleExercise({exercise,index,treasuryBalance=false,pet,map}:{exercise:EditorialExercise;index:number;treasuryBalance?:boolean;pet?:Exclude<EditorialPet,"harpia">;map?:ReactNode}) {
  const section = `vi-exercise-${index + 1}`;
  return <div role="region" aria-labelledby={section} className={styles.exercise} lang="pt-BR" data-article-exercise={exercise.kind}>
    <small className={styles.eyebrow}>EXEMPLO {String(index+1).padStart(2,"0")} · {concepts[exercise.kind]}</small>
    <h3 id={section}>{exercise.title}</h3>
    {map}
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
            <strong>{option.correct?"Correto. ":"Reveja a hipótese. "}</strong>{option.feedback}
          </p>
        </div>)}
      </div>
    </fieldset>
    {exercise.metrics.length || exercise.assumptions ? (
      <details className={styles.context} data-exercise-context>
        <summary>Ver {exercise.assumptions && exercise.metrics.length ? "premissas e pontos de atenção" : exercise.assumptions ? "premissas" : "pontos de atenção"}</summary>
        {exercise.metrics.length ? <ul aria-label="Pontos de atenção">{exercise.metrics.map(metric=><li key={metric}>{metric}</li>)}</ul> : null}
        {exercise.assumptions ? <p className={styles.assumptions}><strong>Premissas:</strong> {exercise.assumptions}</p> : null}
      </details>
    ) : null}
    {pet ? <EditorialPetTip pet={pet} {...hints[pet]}/> : null}
    {treasuryBalance ? <TreasuryBalance name={`${section}-treasury`} /> : null}
  </div>;
}
