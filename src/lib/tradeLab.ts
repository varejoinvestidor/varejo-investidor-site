export type Direction = 'buy' | 'sell' | 'wait';
export type Method = 'ichimoku' | 'price' | 'averages' | 'levels';
export type Candle = { open: number; high: number; low: number; close: number };
export type Scenario = { id: string; method: Method; title: string; market: string; context: string; plan: Direction; explanation: string; before: number[]; after: number[]; stop: number; target: number };
export const methods: Record<Method, string> = { ichimoku: 'Ichimoku', price: 'Price action', averages: 'Médias móveis', levels: 'Suporte e resistência' };
// Todos os preços são unidades fictícias e não representam cotações dos mercados.
export const scenarios: Scenario[] = [
  {id:'I01',method:'ichimoku',title:'Continuidade acima da nuvem',market:'Forex',context:'A estrutura vinha subindo. Observe preço, Tenkan, Kijun e a nuvem antes de decidir.',plan:'buy',explanation:'A manutenção acima da estrutura e o equilíbrio recente favorável permitem formular uma hipótese de continuidade, não uma garantia. O stop representa a invalidação da leitura.',before:[91,92,93,94,95,96,97,98,99,100,99,101,100,102,103,104,103,105],after:[106,104.7,107,109.5,111],stop:102,target:109},
  {id:'I02',method:'ichimoku',title:'Rejeição abaixo da nuvem',market:'Ouro',context:'O preço recua, tenta recuperar e volta a perder força. Compare o fechamento com as linhas.',plan:'sell',explanation:'A hipótese de venda depende da rejeição e do fechamento abaixo das referências. Uma recuperação sustentada invalidaria a leitura. Uma única vela não basta para afirmar reversão.',before:[110,109,108,107,106,105,104,103,102,101,103,102,104,103,102,101,102,100],after:[99,100.5,98,96,95],stop:103,target:96},
  {id:'I03',method:'ichimoku',title:'Dentro da região de equilíbrio',market:'Índices',context:'O gráfico alterna movimentos curtos e os referenciais se aproximam. Existe confirmação?',plan:'wait',explanation:'Preços e referências misturados reduzem a clareza da hipótese. Observar é uma decisão válida mesmo se o mercado avançar depois. O objetivo é evitar forçar uma entrada sem critério.',before:[100,101,99,100,102,99,101,100,99,101,102,100,99,100,101,99,100,101],after:[98,102,100,103,99],stop:98,target:105},
  {id:'P01',method:'price',title:'Rompimento com fechamento',market:'Ações',context:'Uma região foi testada repetidamente. O último fechamento está fora dela. O que faria?',plan:'buy',explanation:'O fechamento acima da região sustenta uma hipótese de rompimento, com invalidação no retorno para dentro da faixa. O desfecho depende da continuidade e do risco definido.',before:[97,99,100,98,100,99,100,98,99,100,99,100,99.5,100,99,100,101,103],after:[102.5,103.5,104.5,106,107],stop:100,target:106},
  {id:'P02',method:'price',title:'Máxima perdida e retorno à faixa',market:'Forex',context:'O preço saiu da faixa e não sustentou o movimento. Observe o retorno e a última mínima.',plan:'sell',explanation:'O retorno à faixa e a perda do nível anterior sugerem falha do rompimento. A tese precisa de invalidação clara acima da região recuperada. Não é uma previsão certa.',before:[100,101,102,100,101,102,101,103,105,104,103,102,101,102,101,100,99.5,98.5],after:[99,97.5,96,95,94],stop:102,target:95},
  {id:'P03',method:'price',title:'Pavio sem confirmação',market:'Cripto',context:'Há uma sequência de velas alternadas. Uma excursão fora da faixa não foi sustentada.',plan:'wait',explanation:'Um pavio pode sinalizar rejeição, mas não demonstra por si só continuidade ou mudança estrutural. Esperar uma nova informação é melhor que inferir a direção pelo resultado posterior.',before:[100,102,99,101,98,100,102,101,103,100,99,101,102,100,101,100,99,100],after:[101,98,102,100,103],stop:97,target:105},
  {id:'M01',method:'averages',title:'Médias inclinadas e correção',market:'Índices',context:'Compare as médias de 9 e 21 períodos e observe a correção antes da retomada.',plan:'buy',explanation:'Médias inclinadas e uma correção que preserva a tendência podem apoiar uma leitura de continuidade. Como são indicadores atrasados, ainda dependem do preço e da invalidação.',before:[90,91,92,93,94,95,96,97,98,99,100,101,102,103,102,101.5,103,104],after:[103.5,105,106,107.8,109],stop:101,target:107},
  {id:'M02',method:'averages',title:'Tendência descendente, repique fraco',market:'Petróleo',context:'A média curta permanece abaixo da longa e o repique perde força.',plan:'sell',explanation:'A relação das médias com o preço pode contextualizar o repique como correção. Um fechamento forte acima da região de invalidação exige abandonar a hipótese.',before:[110,109,108,107,106,105,104,103,102,101,100,99,98,97,98,99,97.5,96.5],after:[97,95,94.5,93,92],stop:99.5,target:93},
  {id:'M03',method:'averages',title:'Cruzamentos repetidos na lateralização',market:'Ações',context:'A direção das médias muda repetidamente. Observe se existe deslocamento sustentado.',plan:'wait',explanation:'Em lateralização as médias se cruzam com frequência e podem produzir leituras contraditórias. O sinal isolado não compensa a ausência de estrutura e pode gerar custos desnecessários.',before:[100,101,102,101,100,99,98,99,100,101,102,101,100,99,100,101,100,99],after:[100,101,98,101,100],stop:96,target:103},
  {id:'S01',method:'levels',title:'Defesa de suporte',market:'Forex',context:'A região inferior recebeu vários testes. Observe a reação e a distância até a resistência.',plan:'buy',explanation:'Uma reação confirmada em região de suporte pode fundamentar uma hipótese com risco delimitado. Quanto menor o espaço até a resistência, mais importante verificar a relação risco-retorno.',before:[105,103,100,102,105,103,100,102,104,101,100,103,105,102,100,101,102,103],after:[102.2,104,105,106,107],stop:100,target:106},
  {id:'S02',method:'levels',title:'Resistência defendida',market:'Ouro',context:'A região superior foi testada e o último fechamento recua.',plan:'sell',explanation:'A rejeição em resistência sustenta a tese de recuo somente enquanto a região permanece defendida. O risco deve ficar explícito; um rompimento sustentado muda a análise.',before:[96,98,100,98,96,99,100,98,97,99,100,98,96,98,100,99,98,97],after:[98,96,95,94,93],stop:100,target:94},
  {id:'S03',method:'levels',title:'Espaço insuficiente até o obstáculo',market:'Cripto',context:'O preço está perto do topo da faixa, sem confirmação de rompimento. O alvo fica muito próximo?',plan:'wait',explanation:'Mesmo uma hipótese direcional plausível pode não oferecer espaço compatível com o risco. Não operar preserva a capacidade de escolher cenários melhores. Não avaliamos uma decisão só pelo ganho posterior.',before:[100,101,103,101,100,102,103,101,100,102,103,101,100,102,103,102,102.5,102.8],after:[103.5,101,103,100,102],stop:100,target:104},
];
export const decisionIndex = 107; // 90 candles de preparação + 18 do caso; decisão depois do índice 107.
export function buildCandles(s: Scenario): Candle[] {
  const first=s.before[0];
  const step=s.method==='ichimoku'&&s.plan!=='wait'?(s.plan==='buy'?0.07:-0.07):0;
  const warm=Array.from({length:90},(_,i)=>first-(89-i)*step+Math.sin(i*0.7)*0.55);
  const closes=[...warm,...s.before,...s.after];
  return closes.map((close,i)=>{ const open=i?closes[i-1]:close-0.15; const wick=0.16+((i*13)%7)*0.035; return {open,close,high:Math.max(open,close)+wick,low:Math.min(open,close)-wick}; });
}
export function average(candles:Candle[],i:number,n:number):number|null { if(i<n-1||i>=candles.length)return null; return candles.slice(i-n+1,i+1).reduce((sum,c)=>sum+c.close,0)/n; }
export function mid(candles:Candle[],i:number,n:number):number|null { if(i<n-1||i>=candles.length)return null; const w=candles.slice(i-n+1,i+1);return (Math.max(...w.map(c=>c.high))+Math.min(...w.map(c=>c.low)))/2; }
export function ichimoku(candles:Candle[],i:number) { const a=mid(candles,i-26,9),b=mid(candles,i-26,26);return {tenkan:mid(candles,i,9),kijun:mid(candles,i,26),spanA:a===null||b===null?null:(a+b)/2,spanB:mid(candles,i-26,52)}; }
export function tradeLevels(s:Scenario,direction:Exclude<Direction,'wait'>){
  const entry=buildCandles(s)[decisionIndex].close;
  const risk=Math.abs(entry-s.stop), reward=Math.abs(s.target-entry);
  return {entry,stop:entry+(direction==='buy'?-risk:risk),target:entry+(direction==='buy'?reward:-reward),risk};
}
export function evaluate(s:Scenario,direction:Direction){
  if(direction==='wait')return { outcome:'Observação', exit:null, r:0, aligned:direction===s.plan };
  const candles=buildCandles(s);const {entry,stop,target,risk}=tradeLevels(s,direction);
  let exit=candles[candles.length-1].close,outcome='Fim da simulação';
  for(const c of candles.slice(decisionIndex+1)){
    const hitStop=direction==='buy'?c.low<=stop:c.high>=stop;
    const hitTarget=direction==='buy'?c.high>=target:c.low<=target;
    if(hitStop){exit=stop;outcome=hitTarget?'Stop (ambiguidade intravela)':'Stop';break;}
    if(hitTarget){exit=target;outcome='Alvo';break;}
  }
  return {outcome,exit,r:((exit-entry)*(direction==='buy'?1:-1))/risk,aligned:direction===s.plan};
}
