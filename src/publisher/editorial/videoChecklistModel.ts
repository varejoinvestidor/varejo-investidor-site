export type VideoChecklistItem = {
  edition_key:string; topic_key:string; recorded_on:string; locale:string; version:string;
  production_state:string; media_sha256:string|null; network:string; account_key:string|null;
  slot_at:string|null; evidence_state:string; version_match:string; receipt_id:string|null;
  permalink:string|null; observed_at:string|null; updated_at:string;
};
export type VideoChecklistSummary={total:number;ready:number;review:number;held:number};
export type ChecklistPage={items:VideoChecklistItem[];summary:VideoChecklistSummary};
export const NETWORK_LABELS = [["facebook","Facebook"],["instagram","Instagram"],["threads","Threads"],["youtube","YouTube"],["x","X"],["tiktok","TikTok"],["binance","Binance"],["linkedin","LinkedIn"],["okx","OKX"]] as const;
export const STATUS_LABELS:Record<string,{label:string;symbol:string;tone:string}>={
  confirmed:{label:"Publicado",symbol:"✓",tone:"text-rise"},
  receipt_recorded:{label:"Recibo",symbol:"◉",tone:"text-paper"},
  reported:{label:"Informado",symbol:"◉",tone:"text-paper"},
  pending:{label:"Pendente",symbol:"○",tone:"text-paper"},
  draft:{label:"Rascunho",symbol:"○",tone:"text-paper"},
  scheduled:{label:"Agendado",symbol:"◷",tone:"text-paper"},
  failed:{label:"Falha",symbol:"!",tone:"text-fall"},
  uncertain:{label:"Conciliar",symbol:"?",tone:"text-fall"},
  not_planned:{label:"Não previsto",symbol:"·",tone:"text-paper/60"},
  nd:{label:"N/D",symbol:"?",tone:"text-paper/60"}
};
export const statusView=(state:string)=>STATUS_LABELS[state]??STATUS_LABELS.nd;
export const topicTitle=(topic:string)=>topic.split(/[-_:]+/).filter(Boolean).map(s=>s.charAt(0).toUpperCase()+s.slice(1)).join(" ");
export function groupVideoEditions(items:VideoChecklistItem[]){
 const groups=new Map<string,{edition:VideoChecklistItem;destinations:Record<string,VideoChecklistItem>}>();
 for(const item of items){let row=groups.get(item.edition_key);if(!row){row={edition:item,destinations:{}};groups.set(item.edition_key,row);}row.destinations[item.network]=item;}
 return [...groups.values()];
}
export const requiresAttention=(item:VideoChecklistItem)=>!["confirmed","not_planned"].includes(item.evidence_state);
/** Load the bounded, scope-aware existing RPC pages; never infer missing cells or promote receipts. */
export async function loadCompleteVideoChecklist(fetchPage:(page:number)=>Promise<ChecklistPage|null>,pageLimit=50){
 const first=await fetchPage(1);if(!first||!Array.isArray(first.items)||!first.summary||!Number.isInteger(first.summary.total)||first.summary.total<0)return {items:null,summary:undefined,partial:false};
 const items=[...first.items],summary=first.summary;
 // One edition has at most nine destinations. At most 5000 scoped destination rows per render.
 const expectedPages=Math.max(1,Math.ceil(summary.total*NETWORK_LABELS.length/100));
 const max=Math.min(pageLimit,expectedPages);let partial=expectedPages>pageLimit;
 for(let page=2;page<=max&&items.length===(page-1)*100;page+=5){
  const batch=await Promise.all(Array.from({length:Math.min(5,max-page+1)},(_,i)=>fetchPage(page+i).catch(()=>null)));
  for(const next of batch){
   if(!next||!Array.isArray(next.items)||!next.summary||next.summary.total!==summary.total||next.summary.ready!==summary.ready||next.summary.review!==summary.review||next.summary.held!==summary.held){partial=true;break;}
   items.push(...next.items);
   if(next.items.length<100)break;
  }
  if(partial)break;
 }
 const seen=new Set<string>();const unique=items.filter(i=>{const k=i.edition_key+":"+i.network;if(seen.has(k)){partial=true;return false;}seen.add(k);return true;});
 if(groupVideoEditions(unique).length!==summary.total)partial=true;
 return {items:unique,summary,partial};
}

/** Only unpublished, unambiguous QA items may transition. The RPC repeats this check under locks. */
export function canCompleteVideoQA(edition:VideoChecklistItem,destinations:VideoChecklistItem[],partial=false){
 return !partial&&["review","held"].includes(edition.production_state)&&destinations.length>0&&destinations.every(d=>["nd","pending","not_planned"].includes(d.evidence_state)&&!d.receipt_id&&!d.permalink&&d.version_match==="nd"&&!d.slot_at);
}
