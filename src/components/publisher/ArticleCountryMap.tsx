import "server-only";
import { articleMapPaths } from "../../publisher/public/articleMapPaths";
import styles from "./ArticleCountryMap.module.css";

const maps = {
  "india-a-nova-fronteira-do-capital-global": "india",
  "japao-a-geopolitica-da-sobrevivencia-energia-poder-e-o-desafio-de-uma-nacao-que-envelhece": "japan",
  "os-3-i-ira-india-e-indonesia-as-tres-forcas-que-podem-redesenhar-a-economia-global": "three",
  "china-6000-anos-construindo-um-sistema": "china",
  "o-carro-alemao-nao-nasce-na-alemanha-a-arquitetura-global-por-tras-de-uma-das-maiores-industrias-do-mundo": "automotive",
  "o-mundo-barato-esta-se-organizando-russia-china-e-ira-na-construcao-de-uma-nova-arquitetura-economica": "eurasia",
} as const;
type MapCode = keyof typeof articleMapPaths;
type Layer = {label:string; country:string; detail:string};
const scenes: Record<MapCode,{title:string;layers:readonly Layer[];note?:string}> = {
  india: {
    title:"Índia: duas leituras da mesma exposição",
    layers:[
      {label:"Economia local",country:"IND",detail:"O PIB descreve a atividade econômica do país. Não representa o resultado de cada empresa nem a composição de um fundo."},
      {label:"Fundo e câmbio",country:"IND",detail:"A exposição por um fundo depende dos ativos incluídos, do preço pago e do efeito cambial para o investidor. O território é o mesmo; a medida de retorno muda."},
    ],
  },
  japan: {
    title:"Japão: da energia importada ao uso industrial",
    layers:[
      {label:"Fornecimento",country:"JPN",detail:"A primeira pergunta é de onde vêm as importações e quais fornecedores poderiam ser substituídos."},
      {label:"Portos e estoques",country:"JPN",detail:"A segunda é por quanto tempo a infraestrutura de entrada e os estoques conseguem sustentar o abastecimento."},
      {label:"Uso industrial",country:"JPN",detail:"A terceira é quanto tempo consumidores industriais teriam para trocar de fonte ou ajustar a produção."},
    ],
  },
  three: {
    title:"Irã, Índia e Indonésia: três mecanismos econômicos",
    layers:[
      {label:"Irã · energia",country:"IRN",detail:"Compare produção de energia e acesso aos mercados: possuir o recurso não equivale a controlar todas as etapas da cadeia."},
      {label:"Índia · escala",country:"IND",detail:"Compare a dimensão do mercado consumidor com a capacidade produtiva para atender essa demanda."},
      {label:"Indonésia · minerais",country:"IDN",detail:"Compare a extração do minério com o processamento local, etapa em que parte do valor pode ser capturada."},
    ],
  },
  china: {
    title:"China: instituições e redes econômicas",
    note:"Contorno atual, usado apenas como referência geográfica. Não representa fronteiras históricas.",
    layers:[
      {label:"Instituições e coordenação",country:"CHN",detail:"A centralização discutida no artigo é uma mudança na forma de governar. Para comparar períodos, observe o que foi reorganizado em cada época."},
      {label:"Comércio e infraestrutura",country:"CHN",detail:"Acompanhe também redes de comércio e infraestrutura. Elas podem mudar em outro ritmo e atravessar mudanças de governo."},
    ],
  },
  automotive: {
    title:"O carro alemão e os elos da produção",
    note:"O mapa compara papéis citados no artigo; não mostra o trajeto nem os fornecedores de um veículo.",
    layers:[
      {label:"Alemanha · engenharia",country:"DEU",detail:"O artigo destaca a capacidade alemã de desenvolver produtos, integrar fornecedores e coordenar a produção, além da montagem."},
      {label:"Chile · matérias-primas",country:"CHL",detail:"O cobre e o lítio chilenos aparecem no artigo para mostrar como parte dos insumos é produzida longe da fábrica final."},
      {label:"China · processamento",country:"CHN",detail:"O artigo aponta a participação da China no processamento de minerais e na cadeia de baterias, etapas diferentes da extração."},
    ],
  },
  eurasia: {
    title:"Rússia, China e Irã: papéis na economia",
    note:"Comparação qualitativa dos perfis citados no artigo, sem trajetos ou cotações.",
    layers:[
      {label:"Rússia · energia",country:"RUS",detail:"Para entender o papel energético discutido no artigo, separe a disponibilidade de recursos da capacidade de vendê-los."},
      {label:"China · indústria e mercado",country:"CHN",detail:"A escala industrial e a demanda são dimensões diferentes. Compare a transformação de insumos com o tamanho do mercado."},
      {label:"Irã · energia e acesso",country:"IRN",detail:"Recursos energéticos e localização influenciam o papel descrito no artigo, mas operar no comércio também depende de capacidade e condições de acesso."},
    ],
  },
};

export function renderArticleCountryMap(language:string,slug:string) {
  const englishIndia = language === "en" && slug === "india-the-new-frontier-of-global-capital";
  const englishChina = language === "en" && slug === "china-6000-years-building-a-system";
  const englishMap = englishIndia || englishChina;
  if (!englishMap && (language !== "pt" || !Object.prototype.hasOwnProperty.call(maps,slug))) return undefined;
  const code = englishIndia ? "india" : englishChina ? "china" : maps[slug as keyof typeof maps];
  const map = articleMapPaths[code];
  const scene: (typeof scenes)[MapCode] = englishIndia ? {
    title:"India: the economy and the fund measure different things",
    layers:[
      {label:"Domestic economy",country:"IND",detail:"GDP measures economic output. It does not tell you which companies a fund owns or how they performed."},
      {label:"Fund holdings and currency",country:"IND",detail:"A fund’s return depends on the assets it owns, the prices paid and the effect of converting rupees into your home currency."},
    ],
  } : englishChina ? {
    title:"China: institutions and economic networks",
    note:"Modern outline for geographic reference only; not a map of historical borders.",
    layers:[
      {label:"Institutions and government",country:"CHN",detail:"Compare how different periods organised government and administration. The territory is a reference, not evidence of an unchanged state."},
      {label:"Trade and infrastructure",country:"CHN",detail:"Follow trade networks and infrastructure separately. Their roles can change at a different pace from government."},
    ],
  } : scenes[code];
  return <fieldset className={styles.map} data-editorial-country-map={code}>
    <legend>{scene.title}</legend>
    <div className={styles.layers}>
      {scene.layers.map(({label},i)=><label key={label}>
        <input type="radio" name={`vi-country-map-${code}`} value={i} defaultChecked={i===0}/>
        <span>{label}</span>
      </label>)}
    </div>
    <figure>
      <svg className={styles.chart} viewBox={`0 0 ${map.width} ${map.height}`} aria-hidden="true">
        <g className={styles.context}>
          {map.context.map((d,i)=><path key={i} d={d} fillRule="evenodd" />)}
        </g>
        {Object.entries(map.countries).map(([id,d])=><path key={id} data-map-country={id}
          data-map-layer-0={scene.layers[0]?.country===id||undefined}
          data-map-layer-1={scene.layers[1]?.country===id||undefined}
          data-map-layer-2={scene.layers[2]?.country===id||undefined}
          className={styles.country} fillRule="evenodd" d={d}/>)}
      </svg>
      <figcaption>
        <span className={styles.legend}><i aria-hidden="true"/> {englishMap?"Country in focus":"País em foco"}</span>{" · "}
        <a href="https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/">Natural Earth, 1:110m</a>
        {scene.note ? <>{" · "}<span data-map-note>{scene.note}</span></> : code==="japan"?" · Etapas de análise, sem rotas.":null}
      </figcaption>
    </figure>
    <div className={styles.current} aria-live="polite">
      {scene.layers.map(({label,detail},i)=><p key={label} data-map-reading={i}><strong>{label}: </strong>{detail}</p>)}
    </div>
    <details className={styles.text}>
      <summary>{englishMap?"Read both explanations as text":"Consultar todas as leituras em texto"}</summary>
      <dl>{scene.layers.map(({label,detail})=><div key={label}><dt>{label}</dt><dd>{detail}</dd></div>)}</dl>
    </details>
  </fieldset>;
}
