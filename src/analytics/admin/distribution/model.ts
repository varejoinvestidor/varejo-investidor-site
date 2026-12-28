/** Read-only operational reporting: this module never queues, sends or retries content. */
export const NETWORKS = {
  whatsapp:"WhatsApp", threads:"Threads", instagram:"Instagram", facebook:"Facebook", x:"X",
  binance:"Binance Square", youtube:"YouTube", tiktok:"TikTok", linkedin:"LinkedIn", okx:"OKX Orbit", site:"Site / Publisher"
} as const;
export const FORMATS = {
  text:"Texto", image:"Imagem", carousel:"Carrossel", video:"Vídeo", reel:"Reel", story:"Story", status:"Status",
  article:"Artigo", short:"Short", poll:"Enquete", message:"Mensagem", nd:"N/D"
} as const;
export const NETWORK_FORMATS: Record<Network, readonly Format[]> = {
  whatsapp:["text","image","video","message","status","poll","nd"], threads:["text","image","carousel","video","poll","nd"],
  instagram:["image","carousel","video","reel","story","nd"], facebook:["text","image","carousel","video","reel","story","poll","nd"],
  x:["text","image","carousel","video","poll","nd"], binance:["text","image","article","video","poll","nd"],
  youtube:["video","short","nd"], tiktok:["video","nd"], linkedin:["text","image","carousel","video","article","nd"],
  okx:["text","image","video","article","nd"], site:["article","nd"]
};
export const STATES = {
  draft:"Rascunho", planned:"Previsto", ready:"Validado / pronto", reserved:"Reservado", scheduled:"Agendado",
  accepted:"Aceito (sem confirmação)", receipt_recorded:"Recibo registrado (não reverificado)", confirmed:"Confirmado no destino",
  held:"Retido", failed:"Falha comprovada", uncertain:"Tentativa incerta", expired:"Janela vencida",
  canceled:"Cancelado", not_planned:"Não previsto"
} as const;
export const ENVIRONMENTS = { tela2:"Tela 2", servidor:"Servidor", muse:"Muse (independente)", n8n:"n8n (histórico)", nd:"N/D" } as const;
export const LEVELS = { formiga:"Formiga", lobo:"Lobo", harpia:"Harpia", publico:"Público geral", nd:"N/D" } as const;
export const REASONS = {
  none:"Sem motivo informado", access:"Sem acesso / conta", credential:"Credencial", media:"Arte ou vídeo indisponível",
  qa:"QA / tradução", approval:"Aprovação pendente", link:"Destino / link não validado", quota:"Limitação da rede",
  reserve:"Trava / Tela 2 indisponível", time_window:"Janela expirada", duplicate:"Duplicidade", uncertain:"Conciliar tentativa",
  platform_error:"Erro comprovado no destino", source_unavailable:"Fonte indisponível", not_due:"Não previsto", paused:"Rota pausada",
  incomplete_receipt:"Recibo incompleto", other:"Outro motivo (ver fonte privada)", nd:"N/D"
} as const;
export const SOURCES = { central:"Central", native:"Comprovante nativo", muse:"Muse", n8n_export:"Outbox n8n (exportação)", publisher:"Publisher" } as const;
export const EVIDENCES = ["none","native_ui","provider_read","export_receipt","operator_report","api_accept","publisher_record"] as const;
export const LOCALES = ["pt","en","es","fr","hi","ar","fa","tr","ja","de","it","ru","id","pl","tl","ko","vi","th","bn","zh","ur","he","uk","ms"] as const;
export const PART_TYPES = { standalone:"Única", root:"Principal", reply:"Resposta", message:"Mensagem da edição" } as const;
export const CONFLICTS = { identity_conflict:"Metadados canônicos conflitantes", state_conflict:"Estado conflitante", receipt_conflict:"Recibo conflitante", duplicate_receipt:"Recibo repetido em chaves distintas", expected_parts_conflict:"Quantidade de partes conflitante" } as const;

export type Network = keyof typeof NETWORKS;
export type Format = keyof typeof FORMATS;
export type State = keyof typeof STATES;
export type Environment = keyof typeof ENVIRONMENTS;
export type RecordV1 = {
  network:Network; account_key:string; locale:typeof LOCALES[number]; level:keyof typeof LEVELS; format:Format;
  edition_key:string; topic_key:string; part_index:number; part_count:number|null; part_type:keyof typeof PART_TYPES;
  edition_at:string; local_tz:string|null; observed_at:string; verified_at:string|null;
  environment:Environment; status:State; reason:keyof typeof REASONS; evidence:typeof EVIDENCES[number];
  receipt_id:string|null; permalink:string|null; source:keyof typeof SOURCES; source_ref:string;
  visibility:"public"|"private"; attempts:number|null; lock_state:"free"|"reserved"|"conflict"|"nd"; approval:"yes"|"no"|"nd";
  prepare_seconds:number|null; reserve_seconds:number|null; send_seconds:number|null; receipt_seconds:number|null;
};
export const RECORD_KEYS = ["network","account_key","locale","level","format","edition_key","topic_key","part_index","part_count","part_type",
  "edition_at","local_tz","observed_at","verified_at","environment","status","reason","evidence","receipt_id","permalink","source","source_ref",
  "visibility","attempts","lock_state","approval","prepare_seconds","reserve_seconds","send_seconds","receipt_seconds"] as const;
const nullable = new Set<string>(["part_count","local_tz","verified_at","receipt_id","permalink","attempts","prepare_seconds","reserve_seconds","send_seconds","receipt_seconds"]);
const enumValue = (map:object, value:unknown) => typeof value==="string" && Object.prototype.hasOwnProperty.call(map,value);
const oneOf = (values:readonly string[], value:unknown) => typeof value==="string" && values.includes(value);
const token = /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/;
const slug = /^[a-z0-9][a-z0-9_.:-]{0,119}$/;
const hash = /^[a-f0-9]{64}$/;
const timezonePattern=/^[A-Za-z_]+(?:\/[A-Za-z0-9_+-]+)+$/;
/** Strict instant: datetime must have Z or numeric UTC offset and a real calendar date. */
export function instant(value:unknown): string|null {
  if(typeof value!=="string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(value)) return null;
  const n=Date.parse(value);
  if(!Number.isFinite(n) || !Number.isFinite(Date.parse(value.slice(0,10)+"T00:00:00Z")) || new Date(value.slice(0,10)+"T00:00:00Z").toISOString().slice(0,10)!==value.slice(0,10)) return null;
  if(Number(value.slice(11,13))>23 || Number(value.slice(14,16))>59 || Number(value.slice(17,19))>59) return null;
  return new Date(n).toISOString();
}
function validZone(x:unknown): boolean {
  if(x==="UTC") return true;
  if(typeof x!=="string" || x.length>64 || !timezonePattern.test(x)) return false;
  try { new Intl.DateTimeFormat("pt-BR",{timeZone:x});return true; } catch{return false;}
}
const hosts:Record<Network,readonly string[]> = {
  whatsapp:["whatsapp.com","www.whatsapp.com"], threads:["threads.com","www.threads.com","threads.net","www.threads.net"],
  instagram:["instagram.com","www.instagram.com"], facebook:["facebook.com","www.facebook.com","m.facebook.com"],
  x:["x.com","www.x.com","twitter.com","www.twitter.com"], binance:["binance.com","www.binance.com"],
  youtube:["youtube.com","www.youtube.com","youtu.be"], tiktok:["tiktok.com","www.tiktok.com"], linkedin:["linkedin.com","www.linkedin.com"],
  okx:["okx.com","www.okx.com"], site:["varejoinvestidor.com","www.varejoinvestidor.com"]
};
/** No query fragments, credentials, private invitation links or profile-only links. */
export function safePermalink(network:Network,value:unknown): boolean {
  if(typeof value!=="string" || value.length>300) return false;
  if(network==="youtube"&&/^https:\/\/(?:www\.)?youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}$/.test(value))return true;
  if(!/^https:\/\/[a-z.]+\/[A-Za-z0-9_./@:+-]+$/.test(value))return false;
  try {
    const u=new URL(value);
    if(u.protocol!=="https:" || u.port || u.username || u.password || u.search || u.hash || !hosts[network].includes(u.hostname)) return false;
    // Do not allow percent-encoded path traversal or delimiters.
    if(/%|(?:^|\/)\.\.?(?:\/|$)/.test(value.slice(value.indexOf("/",8)))) return false;
    const p=u.pathname;
    if(network==="whatsapp")return /^\/channel\/[A-Za-z0-9]+\/[0-9]+\/?$/.test(p);
    if(network==="threads")return /^\/@[A-Za-z0-9_.+-]+\/post\/[A-Za-z0-9_-]+\/?$/.test(p);
    if(network==="instagram")return /^\/(?:p|reel|reels)\/[A-Za-z0-9_-]+\/?$/.test(p)||/^\/stories\/[A-Za-z0-9_.+-]+\/[0-9]+\/?$/.test(p);
    if(network==="facebook")return /^\/(?:[A-Za-z0-9_.+-]+\/posts|reel|videos|[A-Za-z0-9_.+-]+\/videos)\/[A-Za-z0-9_-]+\/?$/.test(p);
    if(network==="x")return /^\/[A-Za-z0-9_.+-]+\/status\/[0-9]+\/?$/.test(p);
    if(network==="binance")return /^(?:\/[a-zA-Z-]+)?\/square\/(?:post|article)\/[A-Za-z0-9_-]+\/?$/.test(p);
    if(network==="youtube")return (u.hostname==="youtu.be" && /^\/[A-Za-z0-9_-]{11}\/?$/.test(p))||/^\/shorts\/[A-Za-z0-9_-]{11}\/?$/.test(p);
    if(network==="tiktok")return /^\/@[A-Za-z0-9_.+-]+\/video\/[0-9]+\/?$/.test(p);
    if(network==="linkedin")return /^\/(?:posts|feed\/update)\/[A-Za-z0-9_:-]+\/?$/.test(p);
    if(network==="okx")return /^\/(?:[a-zA-Z-]+\/)?(?:feed|orbit)\/post\/[A-Za-z0-9_-]+\/?$/.test(p);
    return /^(?:\/[a-z]{2})?\/(?:artigos|articles|insights)\/[A-Za-z0-9_-]+\/?$/.test(p);
  } catch{return false;}
}
function nullableInt(x:unknown,max:number) { return x===null || (typeof x==="number" && Number.isSafeInteger(x) && x>=0 && x<=max); }
export function validateRecord(input:unknown): {record:RecordV1|null; errors:string[]} {
  if(!input || typeof input!=="object" || Array.isArray(input))return {record:null,errors:["objeto inválido"]};
  const raw=input as Record<string,unknown>;
  if(Object.keys(raw).some(k=>!RECORD_KEYS.includes(k as typeof RECORD_KEYS[number])))return {record:null,errors:["campo não permitido; enviar somente metadata"]};
  const x: Record<string,unknown>={};
  for(const k of RECORD_KEYS)x[k]=raw[k]===undefined && nullable.has(k)?null:raw[k];
  const errors:string[]=[];
  const require=(condition:unknown,label:string)=>{if(!condition)errors.push(label);};
  for(const [key,map] of Object.entries({network:NETWORKS,format:FORMATS,status:STATES,environment:ENVIRONMENTS,level:LEVELS,reason:REASONS,source:SOURCES,part_type:PART_TYPES}))require(enumValue(map,x[key]),key);
  require(oneOf(LOCALES,x.locale),"locale");
  require(oneOf(EVIDENCES,x.evidence),"evidence");
  require(oneOf(["public","private"],x.visibility),"visibility");
  require(oneOf(["yes","no","nd"],x.approval),"approval");
  require(oneOf(["free","reserved","conflict","nd"],x.lock_state),"lock_state");
  for(const k of ["account_key","topic_key"] as const)require(typeof x[k]==="string"&&slug.test(x[k] as string),k);
  for(const k of ["edition_key","source_ref"] as const)require(typeof x[k]==="string"&&token.test(x[k] as string),k);
  require(typeof x.part_index==="number"&&Number.isSafeInteger(x.part_index)&&x.part_index>=1&&x.part_index<=20,"part_index");
  require(x.part_count===null||(typeof x.part_count==="number"&&Number.isSafeInteger(x.part_count)&&x.part_count>=1&&x.part_count<=20&&typeof x.part_index==="number"&&x.part_index<=x.part_count),"part_count");
  if(x.part_type==="root"||x.part_type==="standalone")require(x.part_index===1,"parte principal");
  if(x.part_type==="standalone")require(x.part_count===1,"edição única");
  if(x.part_type==="reply")require((x.network==="threads"||x.network==="x")&&typeof x.part_index==="number"&&x.part_index>1,"resposta");
  if(x.network==="threads"&&x.part_count!==null)require(x.part_count===1||x.part_count===5,"Threads: 1 ou 5 partes");
  if(x.network==="threads")require(x.part_type==="root"||x.part_type==="reply"||x.part_type==="standalone","tipo Threads");
  if(enumValue(NETWORKS,x.network)&&enumValue(FORMATS,x.format))require(NETWORK_FORMATS[x.network as Network].includes(x.format as Format),"formato da rede");
  for(const k of ["edition_at","observed_at","verified_at"] as const) {
    if(k==="verified_at"&&x[k]===null)continue;
    const normalized=instant(x[k]);require(normalized!==null,k);if(normalized)x[k]=normalized;
  }
  if(typeof x.verified_at==="string"&&typeof x.observed_at==="string")require(x.verified_at<=x.observed_at,"recibo posterior à observação");
  require(x.local_tz===null||validZone(x.local_tz),"local_tz");
  require(x.receipt_id===null||(typeof x.receipt_id==="string"&&token.test(x.receipt_id)),"receipt_id");
  require(x.permalink===null||(enumValue(NETWORKS,x.network)&&safePermalink(x.network as Network,x.permalink)),"permalink público da rede");
  for(const k of ["prepare_seconds","reserve_seconds","send_seconds","receipt_seconds"] as const)require(nullableInt(x[k],31*86400),k);
  require(nullableInt(x.attempts,10000),"attempts");
  if(["held","failed","uncertain","expired"].includes(String(x.status)))require(x.reason!=="none"&&x.reason!=="nd","motivo necessário");
  if(x.status==="confirmed"||x.status==="receipt_recorded"){
    require(x.verified_at!==null&&(x.receipt_id!==null||x.permalink!==null),"recibo e data obrigatórios");
    require(x.status==="confirmed"?(x.evidence==="native_ui"||x.evidence==="provider_read"):(x.evidence==="export_receipt"||(x.evidence==="operator_report"&&x.source==="central")),"evidência incompatível com confirmação");
  }
  // A native CSV/audit cannot promote a recorded receipt to live destination confirmation.
  if(x.source==="n8n_export")require(x.status!=="confirmed","exportação não é verificação no destino");
  if(x.visibility==="private") {
    require(x.network==="whatsapp"&&x.level==="harpia"&&x.locale==="pt"&&x.account_key==="whatsapp-harpia-pt","destino privado");
    require(x.topic_key==="private-routine"&&typeof x.edition_key==="string"&&hash.test(x.edition_key)&&typeof x.source_ref==="string"&&hash.test(x.source_ref),"somente identificadores privados opacos");
    require(x.permalink===null&&(x.receipt_id===null||(typeof x.receipt_id==="string"&&hash.test(x.receipt_id))),"recibo privado opaco; sem links");
  }
  if(x.account_key==="whatsapp-harpia-pt")require(x.visibility==="private","privacidade Harpia");
  return errors.length?{record:null,errors}:{record:x as RecordV1,errors:[]};
}
export const editionIdentity=(r:RecordV1)=>JSON.stringify([r.network,r.account_key,r.locale,r.edition_key]);
export const partIdentity=(r:RecordV1)=>JSON.stringify([r.network,r.account_key,r.locale,r.edition_key,r.part_index]);
const observationIdentity=(r:RecordV1)=>JSON.stringify([r.source,r.source_ref,r.observed_at]);
export function parseManifest(value:unknown): {records:RecordV1[]; errors:string[]; repeated:number} {
  if(!value || typeof value!=="object" || Array.isArray(value))return {records:[],errors:["Manifesto inválido."],repeated:0};
  const m=value as {schema?:unknown;records?:unknown};
  if(m.schema!=="VI-distribution-observations-v1"||Object.keys(m).some(k=>k!=="schema"&&k!=="records")||!Array.isArray(m.records)||m.records.length<1||m.records.length>250)return {records:[],errors:["Use o manifesto v1, com 1 a 250 observações."],repeated:0};
  const records:RecordV1[]=[], errors:string[]=[], seen=new Map<string,string>();let repeated=0;
  m.records.forEach((v,i)=>{const checked=validateRecord(v);if(!checked.record){errors.push("Linha "+(i+1)+": "+checked.errors.join(", "));return;}
    const r=checked.record;if(r.status==="receipt_recorded"&&r.evidence==="operator_report"){errors.push("Linha "+(i+1)+": recibo editorial exige registro autenticado.");return;}
    const k=observationIdentity(r),value=JSON.stringify(r),prev=seen.get(k);
    if(prev!==undefined){if(prev===value)repeated++;else errors.push("Linha "+(i+1)+": observação conflitante para a mesma origem/data.");return;}
    seen.set(k,value);records.push(r);
  });
  return {records:errors.length?[]:records,errors,repeated};
}
/** Independent audit summary from PR159; never add its row counts to confirmed totals. */
export type AuditNetwork = {network:"threads"|"facebook"; states:{kind:"post"|"reply"|"lane";state:string;count:number}[]; total:number; publicationRecords:number; findings:{severity:string;code:string;locale:string;kind:string;row_id:string}[]};
const AUDIT_STATES=["available","draft","ready","verified","retained","retained_duplicate","uncertain","reserved","attempting","accepted","blocked","canceled","expired","failed"];
const AUDIT_CODES=["missing_identity","unknown_kind_or_state","lane_not_available","incomplete_receipt","attempt_or_receipt_unresolved","invalid_publication_window","ready_expired","ready_not_approved","draft_requires_approval","retained_do_not_send","non_ready_state","duplicate_row_id","duplicate_logical_key","duplicate_receipt_id","duplicate_permalink","account_has_unresolved_control"];
export function parseAudit(value:unknown):{asOf:string;networks:AuditNetwork[]}|null {
  if(!value||typeof value!=="object"||Array.isArray(value))return null;
  const root=value as Record<string,unknown>,asOf=instant(root.as_of);
  if(!asOf||root.mode!=="READ_ONLY"||!root.networks||typeof root.networks!=="object"||Array.isArray(root.networks))return null;
  const networks:AuditNetwork[]=[];
  for(const [name,raw] of Object.entries(root.networks)) {
    if(name!=="threads"&&name!=="facebook"||!raw||typeof raw!=="object")return null;
    const n=raw as Record<string,unknown>;
    if(n.automatic_dispatch_allowed!==false||n.storage_deletion_allowed!==false||!Array.isArray(n.state_counts)||!Array.isArray(n.findings)||n.findings.length>10000)return null;
    const count=(x:unknown): x is number => typeof x==="number"&&Number.isSafeInteger(x)&&x>=0&&x<=1e7;
    if(!count(n.records)||!count(n.publication_records))return null;
    const states:AuditNetwork["states"]=[], findings:AuditNetwork["findings"]=[];
    const keys=new Set<string>();
    for(const row of n.state_counts) {
      if(!row||typeof row!=="object"||!oneOf(["post","reply","lane"],row.kind)||!oneOf(AUDIT_STATES,row.state)||!count(row.count))return null;
      const k=row.kind+":"+row.state;if(keys.has(k))return null;keys.add(k);
      states.push({kind:row.kind,state:row.state,count:row.count});
    }
    if(states.reduce((s,x)=>s+x.count,0)!==n.records||states.filter(x=>x.kind!=="lane").reduce((s,x)=>s+x.count,0)!==n.publication_records)return null;
    for(const row of n.findings) {
      if(!row||typeof row!=="object"||!oneOf(["P0","P1","P2"],row.severity)||!oneOf(AUDIT_CODES,row.code)||!oneOf(LOCALES,row.locale)||!oneOf(["post","reply","lane"],row.kind)||typeof row.row_id!=="string"||!/^\d{1,20}$/.test(row.row_id))return null;
      findings.push({severity:row.severity,code:row.code,locale:row.locale,kind:row.kind,row_id:row.row_id});
    }
    networks.push({network:name,states,total:n.records,publicationRecords:n.publication_records,findings});
  }
  return networks.length?{asOf,networks}:null;
}
export type CurrentPart={record:RecordV1; conflicts:(keyof typeof CONFLICTS)[]; observations:number};
export function stateOf(part:CurrentPart):State|"conflict" {return part.conflicts.length?"conflict":part.record.status;}
export function dayInZone(value:string,zone:string):string {
  const parts=new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:zone}).formatToParts(new Date(value));
  return ["year","month","day"].map(type=>parts.find(p=>p.type===type)?.value??"").join("-");
}
export function formatInstant(value:string|null,zone:string|null):string{
  if(!value||!zone)return "N/D";
  try{return new Intl.DateTimeFormat("pt-BR",{dateStyle:"short",timeStyle:"short",timeZone:zone}).format(new Date(value));}catch{return "N/D";}
}
export function dateRange(period:string,now=new Date()) {
  const days=period==="7"?7:period==="90"?90:30;
  const endDay=dayInZone(now.toISOString(),"America/Sao_Paulo");
  const midnight=new Date(endDay+"T00:00:00-03:00");
  const from=new Date(midnight.getTime()-(days-1)*86400000).toISOString();
  const to=new Date(midnight.getTime()+86400000).toISOString();
  return {days,from,to,label:days+" dias civis BRT"};
}
export type Filters={network:string;account:string;locale:string;format:string;status:string;environment:string;level:string;reason:string};
export function filterParts(parts:CurrentPart[], f:Filters):CurrentPart[]{
  return parts.filter(p=>{
    const r=p.record;return (!f.network||r.network===f.network)&&(!f.account||r.account_key===f.account)&&(!f.locale||r.locale===f.locale)
      &&(!f.format||r.format===f.format)&&(!f.status||stateOf(p)===f.status)&&(!f.environment||r.environment===f.environment)
      &&(!f.level||r.level===f.level)&&(!f.reason||r.reason===f.reason);
  });
}
export type Edition={key:string;parts:CurrentPart[];expected:number|null;confirmed:number;complete:boolean;conflict:boolean;missing:number|null};
export function groupEditions(parts:CurrentPart[]):Edition[] {
  const grouped=new Map<string,CurrentPart[]>();
  for(const part of parts){const k=editionIdentity(part.record);const arr=grouped.get(k)??[];arr.push(part);grouped.set(k,arr);}
  return [...grouped].map(([key,arr])=>{
    const counts=[...new Set(arr.map(p=>p.record.part_count).filter((n):n is number=>n!==null))];
    const expected=counts.length===1?counts[0]:null;
    const indexes=new Set(arr.map(p=>p.record.part_index));
    const conflict=counts.length>1||indexes.size!==arr.length||new Set(arr.map(p=>p.record.edition_at)).size>1||arr.some(p=>p.conflicts.length>0)
      ||(expected!==null&&arr.some(p=>p.record.part_index>expected));
    const confirmed=arr.filter(p=>stateOf(p)==="confirmed").length;
    const complete=!conflict&&expected!==null&&arr.every(p=>p.record.part_count===expected)&&indexes.size===expected&&confirmed===expected;
    return {key,parts:arr.sort((a,b)=>a.record.part_index-b.record.part_index),expected,confirmed,complete,conflict,missing:expected===null?null:Math.max(0,expected-indexes.size)};
  });
}
const increment=(counts:Record<string,number>,key:string)=>{counts[key]=(counts[key]??0)+1;};
export type Stage="prepare_seconds"|"reserve_seconds"|"send_seconds"|"receipt_seconds";
export function summary(filtered:CurrentPart[],all:CurrentPart[]) {
  const states:Record<string,number>={},reasons:Record<string,number>={},formats:Record<string,number>={};
  const byNetwork:Record<string,{total:number;confirmed:number;held:number;uncertain:number}>={};
  const byDay:Record<string,{total:number;confirmed:number}>={};
  const stages:Record<Stage,{n:number;median:number|null;p90:number|null}>={} as Record<Stage,{n:number;median:number|null;p90:number|null}>;
  for(const part of filtered){
    const r=part.record,s=stateOf(part); increment(states,s);increment(formats,r.format);
    if(["held","failed","uncertain","expired","conflict"].includes(s))increment(reasons,r.reason);
    const n=byNetwork[r.network]??={total:0,confirmed:0,held:0,uncertain:0};n.total++;
    if(s==="confirmed")n.confirmed++;else if(s==="uncertain"||s==="conflict")n.uncertain++;else if(["held","failed","expired"].includes(s))n.held++;
    const d=byDay[dayInZone(r.edition_at,"America/Sao_Paulo")]??={total:0,confirmed:0};d.total++;if(s==="confirmed")d.confirmed++;
  }
  for(const stage of ["prepare_seconds","reserve_seconds","send_seconds","receipt_seconds"] as const){
    const times=filtered.map(p=>p.record[stage]).filter((v):v is number=>v!==null).sort((a,b)=>a-b);
    const n=times.length;stages[stage]={n,median:n? n%2?times[(n-1)/2]:(times[n/2-1]+times[n/2])/2:null,p90:n>=5?times[Math.ceil(n*.9)-1]:null};
  }
  const selected=new Set(filtered.map(p=>editionIdentity(p.record)));
  const editions=groupEditions(all).filter(e=>selected.has(e.key));
  return {states,reasons,formats,byNetwork,byDay,stages,editions,complete:editions.filter(e=>e.complete).length,
    confirmed:states.confirmed??0,uncertain:(states.uncertain??0)+(states.conflict??0),held:(states.held??0)+(states.failed??0)+(states.expired??0)};
}

export function distributionFilters(query:Record<string,string|string[]|undefined>):Filters {
  const q=(key:string)=>{const v=query[key];return typeof v==="string"&&v.length<=120?v:"";};
  const key=(map:object,name:string)=>enumValue(map,q(name))?q(name):"";
  return {network:key(NETWORKS,"rede"),account:slug.test(q("conta"))?q("conta"):"",
    locale:oneOf(LOCALES,q("idioma"))?q("idioma"):"",format:key(FORMATS,"formato"),
    status:q("estado")==="conflict"?"conflict":key(STATES,"estado"),environment:key(ENVIRONMENTS,"ambiente"),level:key(LEVELS,"nivel"),reason:key(REASONS,"motivo")};
}
export function distributionPage(query:Record<string,string|string[]|undefined>){
  const q=query.pagina;return typeof q==="string"&&/^\d{1,6}$/.test(q)?Math.max(1,Math.min(100000,Number(q))):1;
}
export type DistributionReport={
  total:number;editionTotal:number;complete:number;page:number;pageCount:number;accounts:string[];
  states:Record<string,number>;reasons:Record<string,number>;formatMatrix:Record<string,number>;
  byNetwork:Record<string,{total:number;confirmed:number;held:number;uncertain:number}>;
  byDay:Record<string,{total:number;confirmed:number}>;
  stages:Record<Stage,{n:number;median:number|null;p90:number|null}>;
  parts:CurrentPart[];
};
export function parseReport(value:unknown):DistributionReport|null {
  const isObject=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
  const n=(v:unknown):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=0;
  const numericMap=(v:unknown,checkKey:(key:string)=>boolean):Record<string,number>|null=>{
    if(!isObject(v))return null;
    const out:Record<string,number>={};
    for(const [key,count] of Object.entries(v)){if(!checkKey(key)||!n(count))return null;out[key]=count;}
    return out;
  };
  if(!isObject(value))return null;
  const x=value;
  if(!n(x.total_parts)||!n(x.edition_total)||!n(x.complete)||!n(x.page)||!n(x.page_count)||
    x.complete>x.edition_total||x.edition_total>x.total_parts||x.page_count!==Math.max(1,Math.ceil(x.edition_total/12))||x.page<1||x.page>x.page_count||
    !Array.isArray(x.accounts)||x.accounts.some(a=>typeof a!=="string"||!slug.test(a))||new Set(x.accounts).size!==x.accounts.length||
    !Array.isArray(x.parts)||x.parts.length>240)return null;
  const states=numericMap(x.states,k=>k==="conflict"||enumValue(STATES,k));
  const reasons=numericMap(x.reasons,k=>enumValue(REASONS,k));
  const formatMatrix=numericMap(x.format_matrix,k=>{const [network,format,extra]=k.split(":");return !extra&&enumValue(NETWORKS,network)&&NETWORK_FORMATS[network as Network].includes(format as Format);});
  if(!states||!reasons||!formatMatrix||Object.values(states).reduce((s,v)=>s+v,0)!==x.total_parts||
     Object.values(formatMatrix).reduce((s,v)=>s+v,0)!==x.total_parts)return null;
  if(!isObject(x.by_network)||!isObject(x.by_day)||!isObject(x.stages))return null;
  const byNetwork:DistributionReport["byNetwork"]={},byDay:DistributionReport["byDay"]={};
  for(const [key,raw] of Object.entries(x.by_network)){
    if(!enumValue(NETWORKS,key)||!isObject(raw)||!n(raw.total)||!n(raw.confirmed)||!n(raw.held)||!n(raw.uncertain)||raw.confirmed+raw.held+raw.uncertain>raw.total)return null;
    byNetwork[key]={total:raw.total,confirmed:raw.confirmed,held:raw.held,uncertain:raw.uncertain};
  }
  for(const [key,raw] of Object.entries(x.by_day)){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(key)||!isObject(raw)||!n(raw.total)||!n(raw.confirmed)||raw.confirmed>raw.total)return null;
    byDay[key]={total:raw.total,confirmed:raw.confirmed};
  }
  if(Object.values(byNetwork).reduce((s,r)=>s+r.total,0)!==x.total_parts||Object.values(byDay).reduce((s,r)=>s+r.total,0)!==x.total_parts||
    Object.values(byNetwork).reduce((s,r)=>s+r.confirmed,0)!==(states.confirmed??0)||Object.values(byDay).reduce((s,r)=>s+r.confirmed,0)!==(states.confirmed??0))return null;
  const stages={} as DistributionReport["stages"];
  const time=(v:unknown):v is number=>typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=2678400;
  for(const key of ["prepare_seconds","reserve_seconds","send_seconds","receipt_seconds"] as const){
    const raw=x.stages[key];
    if(!isObject(raw)||!n(raw.n)||raw.n>x.total_parts||(raw.n>0?!time(raw.median):raw.median!==null)||(raw.n>=5?!time(raw.p90):raw.p90!==null))return null;
    stages[key]={n:raw.n,median:raw.median as number|null,p90:raw.p90 as number|null};
  }
  const parts:CurrentPart[]=[], seen=new Set<string>();
  for(const raw of x.parts){
    if(!isObject(raw)||!n(raw.observation_count)||raw.observation_count<1||!Array.isArray(raw.conflict_codes)||raw.conflict_codes.some(k=>!enumValue(CONFLICTS,k)))return null;
    const {record}=validateRecord(raw.record);if(!record||seen.has(partIdentity(record)))return null;seen.add(partIdentity(record));
    parts.push({record,conflicts:raw.conflict_codes,observations:raw.observation_count});
  }
  const expectedOnPage=Math.min(12,Math.max(0,x.edition_total-(x.page-1)*12));
  if(groupEditions(parts).length!==expectedOnPage)return null;
  return {total:x.total_parts,editionTotal:x.edition_total,complete:x.complete,page:x.page,pageCount:x.page_count,accounts:x.accounts,
    states,reasons,formatMatrix,byNetwork,byDay,stages,parts};
}
