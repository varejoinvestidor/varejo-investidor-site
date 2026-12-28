import type {VideoChecklistItem} from "./videoChecklistModel";

export const MUSE_NETWORKS=["facebook","youtube"] as const;
type MuseNetwork=typeof MUSE_NETWORKS[number];
const production=["ready","review","held","pending_review"] as const;
const evidence=["pending","reported","receipt_recorded","nd","uncertain","draft","scheduled","not_planned","failed"] as const;
const versionMatch=["nd","exact","historical_unverified"] as const;
export type MuseRow={
 edition_key:string;topic:string;locale:string;network:MuseNetwork;production_state:typeof production[number];
 evidence_state:typeof evidence[number];account_key:string|null;version_match:typeof versionMatch[number];
 receipt_id:string|null;permalink:string|null;observed_at:string|null;media_sha256:string|null;
 operator_account_id?:string|null;
};
export type MuseLedger={rows:MuseRow[];schema:string};
const isObject=(x:unknown):x is Record<string,unknown>=>typeof x==="object"&&x!==null&&!Array.isArray(x);
const isId=(x:unknown):x is string=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/.test(x);
const isSha=(x:unknown):x is string=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x);
const nullable=(x:unknown,f:(v:unknown)=>boolean)=>x===null||x===""||f(x);
const shortText=(x:unknown)=>typeof x==="string"&&x.length<=500;
const key=(e:string,n:string)=>e+":"+n;
export const MUSE_LIMIT_BYTES=2_000_000;
export function parseMuseLedger(raw:string):MuseLedger{
 if(raw.length>MUSE_LIMIT_BYTES)throw Error("Arquivo acima do limite de 2 MB.");
 let root:unknown;try{root=JSON.parse(raw)}catch{throw Error("JSON inválido. Selecione o arquivo de conciliação extraído do pacote.")}
 if(!isObject(root)||!Array.isArray(root.rows)||root.rows.length===0||root.rows.length>1000)throw Error("Inventário de conciliação inválido ou acima de 1.000 células.");
 const schema=root.schema;
 if(schema!=="vi-muse-reconciliation-v2.5"&&schema!=="vi-muse-observation-result-v1")throw Error("Formato de conciliação não reconhecido.");
 if(schema==="vi-muse-reconciliation-v2.5"&&(!isObject(root.summary)||root.summary.read_only!==true))throw Error("O arquivo precisa declarar esta operação somente leitura.");
 if(schema==="vi-muse-observation-result-v1"&&(root.send_authorized!==false||root.production_write!==false))throw Error("O resultado precisa declarar ausência de envio e de gravação.");
 const seen=new Set<string>(),ids=new Set<string>(),links=new Set<string>(),rows:MuseRow[]=[];
 for(const [i,x] of root.rows.entries()){
  if(!isObject(x)||!isId(x.edition_key)||!isId(x.topic)||typeof x.locale!=="string"||! /^[a-z]{2}$/.test(x.locale)
   ||!MUSE_NETWORKS.includes(x.network as MuseNetwork)||!production.includes(x.production_state as MuseRow["production_state"])||!evidence.includes(x.evidence_state as MuseRow["evidence_state"])
   ||!versionMatch.includes(x.version_match as MuseRow["version_match"])||!nullable(x.account_key,isId)||!nullable(x.receipt_id,isId)||!nullable(x.permalink,shortText)||!nullable(x.observed_at,shortText)||!nullable(x.media_sha256,isSha)
   ||(x.operator_account_id!==undefined&&!nullable(x.operator_account_id,isId))||x.send_authorized!==false||x.receipt_live_verified!==false
   ||(x.production_state==="ready"&&!isSha(x.media_sha256)))throw Error("Célula "+(i+1)+" inválida ou não declarada somente leitura.");
  const k=key(x.edition_key,x.network as string);if(seen.has(k))throw Error("Célula duplicada no arquivo.");seen.add(k);
  if(x.receipt_id){const id=key(x.network as string,x.receipt_id as string);if(ids.has(id))throw Error("Recibo duplicado no arquivo.");ids.add(id);}
  if(x.permalink){const link=key(x.network as string,x.permalink as string);if(links.has(link))throw Error("Link duplicado no arquivo.");links.add(link);}
  rows.push({edition_key:x.edition_key,topic:x.topic,locale:x.locale,network:x.network as MuseNetwork,production_state:x.production_state as MuseRow["production_state"],
    evidence_state:x.evidence_state as MuseRow["evidence_state"],account_key:(x.account_key||null) as string|null,version_match:x.version_match as MuseRow["version_match"],
    receipt_id:(x.receipt_id||null) as string|null,permalink:(x.permalink||null) as string|null,observed_at:(x.observed_at||null) as string|null,media_sha256:(x.media_sha256||null) as string|null,
    operator_account_id:(x.operator_account_id||null) as string|null});
 }
 return {schema,rows};
}

export const MUSE_DISPOSITIONS={
 receipt_conflict:{label:"Conflito de comprovante",group:"block"},
 identity_conflict:{label:"Divergência de edição ou idioma",group:"block"},
 hash_conflict:{label:"Versão divergente",group:"block"},
 account_conflict:{label:"Conta divergente",group:"block"},
 source_not_ready:{label:"Produção retida na origem",group:"block"},
 central_not_ready:{label:"Produção retida na Central",group:"block"},
 no_record:{label:"Edição ou destino ausente na Central",group:"block"},
 no_account:{label:"Conta a conciliar",group:"block"},
 not_planned:{label:"Destino não previsto",group:"block"},
 preserve_attempt:{label:"Preservar rascunho ou tentativa",group:"review"},
 historical:{label:"Evidência histórica a conciliar",group:"review"},
 receipt_review:{label:"Recibo documental a conferir",group:"review"},
 reported:{label:"Relato sem confirmação individual",group:"review"},
 await_native:{label:"Sem confirmação individual",group:"review"},
 preserve_receipt:{label:"Comprovante registrado na Central",group:"preserve"},
 confirmed_central:{label:"Confirmado na Central",group:"preserve"}
} as const;
export type MuseDisposition=keyof typeof MUSE_DISPOSITIONS;
export type MuseComparison={source:MuseRow;current:VideoChecklistItem|null;disposition:MuseDisposition};
export function nativeIdFromMuseLink(network:MuseNetwork,raw:string|null):string|null{
 if(!raw)return null;
 try{
  const u=new URL(raw);if(u.protocol!=="https:"||u.username||u.password||u.port)return null;
  const path=u.pathname.replace(/\/$/,""),host=u.hostname;
  if(network==="youtube"){
   let id="";
   if(["youtube.com","www.youtube.com","m.youtube.com"].includes(host)){
    if(path==="/watch"&&u.searchParams.getAll("v").length===1)id=u.searchParams.get("v")??"";
    else id=path.match(/^\/shorts\/([A-Za-z0-9_-]{11})$/)?.[1]??"";
   }else if(host==="youtu.be")id=path.match(/^\/([A-Za-z0-9_-]{11})$/)?.[1]??"";
   return /^[A-Za-z0-9_-]{11}$/.test(id)?id:null;
  }
  return ["facebook.com","www.facebook.com","m.facebook.com"].includes(host)?path.match(/^\/(?:[^/]+\/)?(?:reel|videos|posts)\/(\d+)$/)?.[1]??null:null;
 }catch{return null}
}
const nativeTimestamp=(v:string|null)=>!!v&&/(?:Z|[+-]\d\d:\d\d)$/.test(v)&&Number.isFinite(Date.parse(v));

/** Pure comparison. No sending, imports, state promotion or mutation. Only the DB checklist can supply confirmed status. */
export function compareMuseLedger(ledger:MuseLedger,items:VideoChecklistItem[]|null,partial=false){
 if(!items||partial)return null;
 const byKey=new Map<string,VideoChecklistItem>(),receiptOwners=new Map<string,Set<string>>(),linkOwners=new Map<string,Set<string>>();
 const add=(map:Map<string,Set<string>>,id:string,owner:string)=>{const owners=map.get(id)??new Set<string>();owners.add(owner);map.set(id,owners);};
 for(const i of items){
  const k=key(i.edition_key,i.network);if(byKey.has(k))return null;byKey.set(k,i);
  if(i.receipt_id)add(receiptOwners,key(i.network,i.receipt_id),k);
  if(i.permalink)add(linkOwners,key(i.network,i.permalink),k);
 }
 const conflict=(owners:Set<string>|undefined,k:string)=>!!owners&&([...owners].some(owner=>owner!==k));
 const classify=(s:MuseRow,c:VideoChecklistItem|null):MuseDisposition=>{
  if(s.production_state!=="ready")return "source_not_ready";
  if(!c)return "no_record";
  if(c.locale!==s.locale||c.topic_key!==s.topic)return "identity_conflict";
  if(c.production_state!=="ready"||c.hold!=null)return "central_not_ready";
  if(!isSha(c.media_sha256)||c.media_sha256!==s.media_sha256)return "hash_conflict";
  if(s.evidence_state==="not_planned"||c.evidence_state==="not_planned")return "not_planned";
  // The file's historical account is a reference, not a grant or verified identity.
  if(s.operator_account_id&&s.account_key&&s.operator_account_id!==s.account_key)return "account_conflict";
  const sourceAccount=s.operator_account_id??s.account_key;
  if(!sourceAccount||!c.account_key)return "no_account";
  if(sourceAccount!==c.account_key)return "account_conflict";
  const k=key(s.edition_key,s.network);
  if((s.receipt_id&&c.receipt_id&&s.receipt_id!==c.receipt_id)||(s.permalink&&c.permalink&&s.permalink!==c.permalink)
   ||(s.receipt_id&&conflict(receiptOwners.get(key(s.network,s.receipt_id)),k))||(s.permalink&&conflict(linkOwners.get(key(s.network,s.permalink)),k)))return "receipt_conflict";
  if(c.evidence_state==="confirmed"&&c.version_match==="exact"&&(c.receipt_id||c.permalink))return "confirmed_central";
  if(["uncertain","draft","scheduled"].includes(s.evidence_state)||["uncertain","draft","scheduled"].includes(c.evidence_state))return "preserve_attempt";
  if(c.evidence_state==="receipt_recorded"&&c.version_match==="exact"&&(c.receipt_id||c.permalink))return "preserve_receipt";
  if(s.version_match==="historical_unverified"||c.version_match==="historical_unverified"||c.receipt_id||c.permalink)return "historical";
  if(s.receipt_id||s.permalink||s.evidence_state==="receipt_recorded"){
   return s.evidence_state==="receipt_recorded"&&s.version_match==="exact"&&!!s.receipt_id&&nativeIdFromMuseLink(s.network,s.permalink)===s.receipt_id&&nativeTimestamp(s.observed_at)?"receipt_review":"historical";
  }
  if(s.evidence_state==="reported"||c.evidence_state==="reported")return "reported";
  return "await_native";
 };
 const comparisons=ledger.rows.map(source=>{const current=byKey.get(key(source.edition_key,source.network))??null;return {source,current,disposition:classify(source,current)};});
 const order=Object.keys(MUSE_DISPOSITIONS) as MuseDisposition[];
 comparisons.sort((a,b)=>order.indexOf(a.disposition)-order.indexOf(b.disposition)||a.source.locale.localeCompare(b.source.locale)||a.source.edition_key.localeCompare(b.source.edition_key)||a.source.network.localeCompare(b.source.network));
 const counts={block:0,review:0,preserve:0},dispositions:Partial<Record<MuseDisposition,number>>={};
 for(const row of comparisons){const g=MUSE_DISPOSITIONS[row.disposition].group;counts[g]++;dispositions[row.disposition]=(dispositions[row.disposition]??0)+1;}
 return {comparisons,counts,dispositions,ready:ledger.rows.filter(r=>r.production_state==="ready").length};
}
