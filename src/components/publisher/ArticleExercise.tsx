import type { EditorialExercise } from "../../publisher/public/editorialExampleCatalog";
import styles from "./ArticleExercise.module.css";

const concepts = {visual:"Leitura visual",scenario:"Teste de cenário",checkpoint:"Checagem de entendimento"} as const;

export function ArticleExercise({exercise,index,treasuryBalance=false}:{exercise:EditorialExercise;index:number;treasuryBalance?:boolean}) {
  const section = `vi-exercise-${index + 1}`;
  return <div role="region" aria-labelledby={section} className={styles.exercise} lang="pt-BR" data-article-exercise={exercise.kind}>
    <small>EXEMPLO {String(index+1).padStart(2,"0")} · {concepts[exercise.kind]}</small>
    <h3 id={section}>{exercise.title}</h3>
    <p>{exercise.prompt}</p>
    {exercise.metrics.length ? <ul aria-label="Pontos de atenção">{exercise.metrics.map(metric=><li key={metric}>{metric}</li>)}</ul> : null}
    {exercise.assumptions ? <p className={styles.assumptions}><strong>Premissas:</strong> {exercise.assumptions}</p> : null}
    {treasuryBalance ? (
      <figure>
        <table>
          <caption>Sem novas entradas</caption>
          <thead><tr><th scope="col">Prazo</th><th scope="col">Saldo</th></tr></thead>
          <tbody>{[["D0","+R$ 300 mil"],["D30","+R$ 120 mil"],["D60","−R$ 20 mil"],["D90","−R$ 320 mil"]].map(([day,balance])=>
            <tr key={day}><th scope="row">{day}</th><td>{balance}</td></tr>)}</tbody>
        </table>
      </figure>
    ) : null}
    {exercise.options.map(option=><details key={option.label} name={section}>
      <summary>{option.label}</summary>
      <p data-answer={option.correct?"correct":"review"}><strong>{option.correct?"Correto. ":"Reveja a hipótese. "}</strong>{option.feedback}</p>
    </details>)}
  </div>;
}
