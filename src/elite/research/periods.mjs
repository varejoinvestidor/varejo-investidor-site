// ISO calendar dates refer to the verified closure date in America/Sao_Paulo, not trade entry/update.
export const MARKETS = ["forex","index","commodity","crypto","equity","etf","other"];
export const UNITS = ["pip","index_point","price_point","percent","money"];
export const SOURCES = ["broker_statement","official_signal_close","verified_manual"];
export const validDate = s => typeof s==="string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s+"T12:00:00Z")) && new Date(s+"T12:00:00Z").toISOString().slice(0,10)===s;
export function saoPauloToday(date=new Date()) {
  return new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).format(date);
}
export function periodBounds(kind,anchor){
  if(!["day","week","month"].includes(kind)||!validDate(anchor))throw Error("Período inválido");
  const start=new Date(anchor+"T12:00:00Z"),end=new Date(start);
  if(kind==="week") {start.setUTCDate(start.getUTCDate()-((start.getUTCDay()+6)%7));end.setTime(start.getTime());end.setUTCDate(end.getUTCDate()+6);}
  if(kind==="month"){start.setUTCDate(1);end.setUTCMonth(end.getUTCMonth()+1,0);}
  return {from:start.toISOString().slice(0,10),to:end.toISOString().slice(0,10)};
}
function scalar(v){if(typeof v==="number"&&Number.isFinite(v))return String(v);return typeof v==="string"?v.trim():"";}
export function validateFact(input,today=saoPauloToday()){
  const errors=[];
  const market=scalar(input.market),unit=scalar(input.unit),venue=scalar(input.venue),currency=scalar(input.currency).toUpperCase(),source_kind=scalar(input.source_kind),evidence_ref=scalar(input.evidence_ref),closed_on=scalar(input.closed_on),raw=scalar(input.value).replace(",",".");
  if(!MARKETS.includes(market))errors.push("Classe de mercado obrigatória.");
  if(!UNITS.includes(unit)||unit==="pip"&&market!=="forex"||unit==="index_point"&&market!=="index")errors.push("Unidade incompatível com o mercado.");
  if(venue.length>64||["equity","etf"].includes(market)&&!venue)errors.push("Informe bolsa/mercado para ação ou ETF.");
  if(!validDate(closed_on)||closed_on<"2018-01-01"||closed_on>today)errors.push("Informe data real de encerramento, sem datas futuras.");
  if(!/^[+-]?\d{1,14}(?:\.\d{1,8})?$/.test(raw)||!Number.isFinite(Number(raw)))errors.push("Informe resultado decimal válido (até 8 casas).");
  if(unit==="money"?!/^[A-Z]{3}$/.test(currency):currency!=="")errors.push("Moeda obrigatória apenas para valor monetário.");
  if(!SOURCES.includes(source_kind)||!evidence_ref||evidence_ref.length>200)errors.push("Informe fonte e referência documental.");
  if(errors.length)return {ok:false,errors};
  return {ok:true,value:{market,unit,venue:venue||null,currency:currency||null,source_kind,evidence_ref,closed_on,value:raw}};
}
// Compare timestamp instants with microsecond precision, avoiding Date millisecond truncation.
export function sameOperationVersion(a,b) {
  const normalize=s=>{
    if(typeof s!=="string")return null;
    const m=s.match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}:\d{2})(?:\.(\d{1,6}))?(Z|[+-]\d{2}(?::?\d{2})?)$/);
    if(!m)return null;
    const zone=m[4]==="Z"?"Z":m[4].length===3?m[4]+":00":m[4];
    const sec=Date.parse(m[1]+"T"+m[2]+zone);
    if(!Number.isFinite(sec))return null;
    return BigInt(sec)*1000n+BigInt((m[3]||"").padEnd(6,"0"));
  };
  const l=normalize(a),r=normalize(b);return l!==null&&l===r;
}
const precision=8;
function fixed(value){
  const s=String(value),m=s.match(/^(-?)(\d+)(?:\.(\d{1,8}))?$/);
  if(!m)return null;
  return (m[1]? -1n:1n)*(BigInt(m[2])*100000000n+BigInt((m[3]||"").padEnd(precision,"0")));
}
function asDecimal(n){
  const sign=n<0n?"-":"",abs=n<0n?-n:n;
  return sign+(abs/100000000n).toString()+"."+(abs%100000000n).toString().padStart(8,"0").replace(/0+$/,"").padEnd(1,"0");
}
export function summarizeVerified(facts,bounds){
  const groups=new Map(),seen=new Set();let eligible=0,stale=0,privateRows=0,invalid=0,duplicates=0;
  for(const fact of facts){
    if(!validDate(fact.closed_on)||fact.closed_on<bounds.from||fact.closed_on>bounds.to){invalid++;continue;}
    const op=fact.operation;
    if(!op||op.status!=="closed"||op.asset!==fact.asset||!sameOperationVersion(op.updated_at,fact.operation_version)){stale++;continue;}
    if(op.show_public!==true){privateRows++;continue;}
    if(typeof fact.operation_id!=="string"||!MARKETS.includes(fact.market)||!UNITS.includes(fact.unit)||fact.unit==="pip"&&fact.market!=="forex"||fact.unit==="index_point"&&fact.market!=="index"||fact.unit==="money"&&!/^[A-Z]{3}$/.test(fact.currency||"")){invalid++;continue;}
    if(seen.has(fact.operation_id)){duplicates++;continue;}seen.add(fact.operation_id);
    const value=fixed(fact.value);if(value===null){invalid++;continue;}
    // Unit aggregation is explicit: price/index points stay with symbol and venue; percent is never summed.
    const instrument=["index_point","price_point"].includes(fact.unit)?fact.asset:null;
    const venue=instrument?fact.venue||null:null;
    const currency=fact.unit==="money"?fact.currency:null;
    const key=JSON.stringify([fact.market,fact.unit,currency,instrument,venue]);
    const g=groups.get(key)||{market:fact.market,unit:fact.unit,currency,instrument,venue,count:0,wins:0,losses:0,neutral:0,total:0n,min:value,max:value};
    g.count++;if(value>0n)g.wins++;else if(value<0n)g.losses++;else g.neutral++;
    if(value<g.min)g.min=value;if(value>g.max)g.max=value;g.total+=value;groups.set(key,g);eligible++;
  }
  return {coverage:"unverified",eligible,stale,privateRows,invalid,duplicates,groups:[...groups.values()].map(g=>({...g,total:g.unit==="percent"?null:asDecimal(g.total),min:asDecimal(g.min),max:asDecimal(g.max)}))};
}
