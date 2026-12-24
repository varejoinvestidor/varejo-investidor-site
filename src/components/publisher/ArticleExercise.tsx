import type { ReactNode } from "react";
import type { EditorialExercise } from "../../publisher/public/editorialExampleCatalog";
import { EditorialPetTip, type EditorialPet } from "./EditorialPetSprite";
import styles from "./ArticleExercise.module.css";

const copy = {
  pt: {lang:"pt-BR",example:"EXEMPLO",visual:"Leitura visual",scenario:"Teste de cenário",checkpoint:"Checagem de entendimento",
    correct:"Correto. ",review:"Reveja a hipótese. ",show:"Ver",assumptions:"premissas",points:"pontos de atenção",and:"e",assumptionsLabel:"Premissas:",pointsLabel:"Pontos de atenção"},
  es: {lang:"es",example:"EJEMPLO",visual:"Lectura visual",scenario:"Prueba de escenario",checkpoint:"Comprueba lo aprendido",
    correct:"Correcto. ",review:"Revisa la hipótesis. ",show:"Ver",assumptions:"supuestos",points:"datos clave",and:"y",assumptionsLabel:"Supuestos:",pointsLabel:"Datos clave"},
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
type PtScenarioBar = Readonly<{ label:string; value:number; display:string }>;
type PtScenarioData = Readonly<{ title:string; axis:string; explanation:string; bars:readonly PtScenarioBar[]; max?:number; related?:Readonly<{slug:string;label:string}> }>;

function PtScenarioVisual({slug}:{slug?:string}) {
  let data:PtScenarioData | undefined;
  switch (slug) {
    case "gerenciamento-de-capital-da-sobrevivencia-a-construcao-de-um-sistema-global":
      data = {
        title:"A mesma diferença, duas bases",
        axis:"Saldo em reais, escala de R$ 0 a R$ 2 mil",
        explanation:"A diferença é de R$ 400 nos dois sentidos. A queda usa R$ 2.000 como base; a recuperação usa R$ 1.600.",
        bars:[{label:"Antes da queda",value:2000,display:"R$ 2.000"},{label:"Após a queda",value:1600,display:"R$ 1.600"}],
      };
      break;
    case "o-tamanho-da-sua-base-define-o-tamanho-da-sua-aposentadoria":
      data = {
        title:"Aportes iguais, prazos diferentes",
        axis:"Total contribuído em reais, escala de R$ 0 a R$ 72 mil",
        explanation:"São R$ 300 por mês em cada trajetória. O exemplo só soma contribuições: não há rendimentos, inflação nem impostos.",
        bars:[{label:"240 meses",value:72000,display:"R$ 72.000"},{label:"120 meses",value:36000,display:"R$ 36.000"}],
      };
      break;
    case "renda-o-motor-do-capital":
      data = {
        title:"O reajuste não aumentou a sobra",
        axis:"Excedente mensal, escala de R$ 0 a R$ 600",
        explanation:"Antes: R$ 4.000 − R$ 3.400 = R$ 600. Depois: R$ 4.300 − R$ 3.750 = R$ 550. A renda aumentou, mas a sobra caiu R$ 50 por mês.",
        bars:[{label:"Antes do reajuste",value:600,display:"R$ 600"},{label:"Após o reajuste",value:550,display:"R$ 550"}],
      };
      break;
    case "o-custo-da-pressa":
      data = {
        title:"Uma perda de 20% exige uma alta de 25% para voltar",
        axis:"Saldo em reais, escala de R$ 0 a R$ 10 mil",
        explanation:"Na queda, R$ 2.000 representam 20% de R$ 10.000. Na recuperação, os mesmos R$ 2.000 representam 25% de R$ 8.000. Não há taxas nem novos aportes.",
        bars:[{label:"Saldo inicial",value:10000,display:"R$ 10.000"},{label:"Após a perda",value:8000,display:"R$ 8.000"},{label:"Após a recuperação",value:10000,display:"R$ 10.000"}],
      };
      break;
    case "carteira-de-protecao-como-construir-um-patrimonio-preparado-para-diferentes-cenarios-economicos":
      data = {
        title:"O que sobra depois de vender sob pressão?",
        axis:"Valores em reais, escala de R$ 0 a R$ 140 mil",
        explanation:"O caixa de R$ 60 mil mais a venda por R$ 80 mil somam R$ 140 mil. Pagando R$ 120 mil no mesmo dia, sobram R$ 20 mil. Se a venda não liquidar no prazo, essa conta muda.",
        bars:[{label:"Caixa + venda",value:140000,display:"R$ 140 mil"},{label:"Conta imediata",value:120000,display:"R$ 120 mil"},{label:"Caixa após pagar",value:20000,display:"R$ 20 mil"}],
      };
      break;
    case "o-legado-nao-e-apenas-dinheiro":
      data = {
        title:"Caixa dá tempo para organizar a sucessão",
        axis:"Cobertura de despesas, escala de 0 a 12 meses",
        explanation:"R$ 36 mil cobrem 8 meses a R$ 4,5 mil por mês. Para 12 meses, seriam necessários R$ 54 mil. O cenário não considera inflação ou despesas extras.",
        bars:[{"label":"Caixa disponível","value":8,"display":"8 meses"},{"label":"Planejamento de um ano","value":12,"display":"12 meses"}],
        related:{"slug":"mobilidade-geracional-o-verdadeiro-patrimonio-e-fazer-com-que-a-proxima-geracao-comece-mais-a-frente","label":"Como o patrimônio muda o ponto de partida da próxima geração"},
      };
      break;
    case "mobilidade-geracional-o-verdadeiro-patrimonio-e-fazer-com-que-a-proxima-geracao-comece-mais-a-frente":
      data = {
        title:"O mesmo aporte, seis meses de diferença",
        axis:"Prazo até R$ 12 mil, escala de 0 a 24 meses",
        explanation:"A vantagem inicial de R$ 3 mil equivale a seis aportes de R$ 500. A comparação isola o ponto de partida: não há juros, inflação nem mudança de renda.",
        bars:[{"label":"Começa do zero","value":24,"display":"24 meses"},{"label":"Começa com R$ 3 mil","value":18,"display":"18 meses"}],
        related:{"slug":"o-legado-nao-e-apenas-dinheiro","label":"Por que o legado não é apenas dinheiro"},
      };
      break;
    case "o-emocional-tambem-e-um-risco":
      data = {
        title:"O mesmo numerador, duas perguntas",
        axis:"Frequência do mesmo grupo de quatro casos, escala de 0% a 100%",
        explanation:"Quatro casos são 20% das 20 decisões e cerca de 66,7% dos 6 desvios. O denominador precisa aparecer junto do percentual. A amostra fictícia não prova que perder causa desvio.",
        bars:[{"label":"De todas as decisões","value":20,"display":"4 de 20 (20%)"},{"label":"Das decisões fora do plano","value":66.7,"display":"4 de 6 (66,7%)"}],
        related:{"slug":"o-custo-da-pressa","label":"Como decisões apressadas comprimem sua margem para erro"}, max:100,
      };
      break;
    case "paridade-de-risco":
      data = {
        title:"Mesmo capital não equivale ao mesmo risco",
        axis:"Participação na variância com pesos iguais, escala de 0% a 100%",
        explanation:"Com pesos de 50% e correlação zero, as parcelas são (0,5 × 10%)² e (0,5 × 20%)². A segunda é quatro vezes maior. Esses valores não são perdas nem retornos.",
        bars:[{label:"Ativo A: volatilidade de 10%",value:20,display:"20% da variância"},{label:"Ativo B: volatilidade de 20%",value:80,display:"80% da variância"}],
      };
      break;
    default:
      return null;
  }
  const max = data.max ?? (slug === "paridade-de-risco" ? 100 : Math.max(...data.bars.map(bar => bar.value)));
  return <details className={styles.context} data-pt-scenario-visual>
    <summary>Ver gráfico do cenário</summary>
    <figure className={styles.scenarioFigure}>
      <figcaption><strong>{data.title}</strong><small>{data.axis}</small></figcaption>
      <ul>
        {data.bars.map(({label,value,display}) => <li key={label}>
          <span>{label}</span><strong>{display}</strong>
          <span className={styles.scenarioBar} aria-hidden="true">
            <svg viewBox={`0 0 ${max} 1`} preserveAspectRatio="none" focusable="false">
              <rect width={value} height="1" />
            </svg>
          </span>
        </li>)}
      </ul>
      <p>{data.explanation}</p>
      {data.related ? <p><strong>Leitura complementar:</strong> <a href={`/artigos/${data.related.slug}`}>{data.related.label}</a></p> : null}
    </figure>
  </details>;
}

export function ArticleExercise({exercise,index,treasuryBalance=false,pet,map,language="pt",articleSlug}:{exercise:EditorialExercise;index:number;language?:string;articleSlug?:string;treasuryBalance?:boolean;pet?:Exclude<EditorialPet,"harpia">;map?:ReactNode}) {
  const section = `vi-exercise-${index + 1}`;
  const ui = copy[language === "en" ? "en" : language === "es" ? "es" : "pt"];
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
    {language === "pt" && exercise.kind === "scenario" ? <PtScenarioVisual slug={articleSlug} /> : null}
    {pet ? <EditorialPetTip pet={pet} {...hints[pet]}/> : null}
    {treasuryBalance ? <TreasuryBalance name={`${section}-treasury`} /> : null}
  </div>;
}
