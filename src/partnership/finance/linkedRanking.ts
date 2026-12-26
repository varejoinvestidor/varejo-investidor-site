import {salesBucket} from "../lastlink/metrics";
type Rec=Record<string,unknown>;
const name=(v:unknown)=>typeof v==="string"&&v.trim()&&v.length<=180&&!/@/.test(v)?v.trim():"Nome não disponível";
const amount=(v:unknown)=>{if((typeof v!=="number"&&typeof v!=="string")||!/^\d+(?:\.\d{1,2})?$/.test(String(v)))return null;const [whole,fraction=""]=String(v).split(".");const c=Number(whole)*100+Number(fraction.padEnd(2,"0"));return Number.isSafeInteger(c)?c:null;};
const add=(a:number|null,b:number|null)=>a===null||b===null||!Number.isSafeInteger(a+b)?null:a+b;
type Row={label:string;currency:string;count:number;newCount:number;renewalCount:number;unknownRenewal:number;gross:number|null;affiliateCommission:number|null;products:string[]};
type Internal=Row&{productsSet:Set<string>};
/** Historical linked charges only. Never add to Sales API. Use only explicit manual links; no inferred identity. */
export function rankLinkedCharges(orders:Rec[],partners:Rec[]){
 const known=new Map(partners.map(p=>[p.id,{name:name(p.name),kind:p.kind}])),affiliates=new Map<string,Internal>(),leaders=new Map<string,Internal>();const seen=new Set<unknown>();
 let approved=0,unlinked=0,leaderUnlinked=0,unknownCurrency=0;
 function accumulate(target:Map<string,Internal>,identity:unknown,c:string,order:Rec,person:{name:string;kind:unknown}){
  const key=String(identity)+":"+c;
  const a=target.get(key)??{label:person.name,currency:c,count:0,newCount:0,renewalCount:0,unknownRenewal:0,gross:0,affiliateCommission:0,products:[],productsSet:new Set<string>()};
  a.count++;a.gross=add(a.gross,amount(order.gross_amount));a.affiliateCommission=add(a.affiliateCommission,amount(order.affiliate_commission));if(order.renewal===true)a.renewalCount++;else if(order.renewal===false)a.newCount++;else a.unknownRenewal++;
  a.productsSet.add(name(order.product));target.set(key,a);
 }
 for(const o of orders){
  if(typeof o.id!=="string"||seen.has(o.id))throw new Error("Registro histórico inválido/repetido.");seen.add(o.id);
  if(o.is_test!==false||!o.paid_at||salesBucket(o)!=="approved")continue;
  approved++;const c=typeof o.currency==="string"&&/^[A-Z]{3}$/.test(o.currency)?o.currency:"N/D";if(c==="N/D")unknownCurrency++;
  const partner=known.get(o.partner_id);
  if(o.link_status!=="manual"||partner?.kind!=="affiliate"){unlinked++;continue;}
  accumulate(affiliates,o.partner_id,c,o,partner);
  const leader=known.get(o.leader_id);
  if(leader?.kind==="leader"&&o.leader_id!==o.partner_id)accumulate(leaders,o.leader_id,c,o,leader);
  else leaderUnlinked++;
 }
 const finish=(map:Map<string,Internal>)=>[...map.values()].map(({productsSet,...r})=>({...r,products:[...productsSet].sort()})).sort((a,b)=>a.currency.localeCompare(b.currency)||b.count-a.count||(b.gross??-1)-(a.gross??-1));
 return {approved,unlinked,leaderUnlinked,unknownCurrency,affiliates:finish(affiliates),leaders:finish(leaders)};
}
export type LinkedRanking=ReturnType<typeof rankLinkedCharges>;
