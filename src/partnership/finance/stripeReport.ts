/** Stripe official balance transactions; source settlement currency, not order-level revenue.
 * All row IDs are process-local for pagination/dedupe only. No source expansion, customer or PII.
 */
type Rec = Record<string,unknown>;
const rec=(v:unknown):Rec=>v&&typeof v==="object"&&!Array.isArray(v)?v as Rec:{};
const int=(v:unknown):v is number=>typeof v==="number"&&Number.isSafeInteger(v);
const sum=(a:number,b:number)=>{const n=a+b;if(!Number.isSafeInteger(n))throw new Error("Total acima do limite.");return n;};
const currency=(v:unknown)=>typeof v==="string"&&/^[a-z]{3}$/.test(v)?v.toUpperCase():null;
const group=(v:unknown)=>typeof v==="string"&&/^[a-z_]{1,64}$/.test(v)?v:"unclassified";
export function stripeRange(from:string,to:string){
 const start=Date.parse(from+"T00:00:00-03:00")/1000,end=Date.parse(to+"T00:00:00-03:00")/1000+86400;
 const day=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s+"T00:00:00Z").toISOString().slice(0,10)===s;
 if(!day(from)||!day(to)||start>=end||end-start>366*86400)throw new Error("Período inválido.");
 return {start,end};
}
type Total={count:number;gross:number;fees:number;net:number;availableNet:number;pendingNet:number};
const zero=():Total=>({count:0,gross:0,fees:0,net:0,availableNet:0,pendingNet:0});
const add=(a:Total,r:{amount:number;fee:number;net:number;status:string})=>{a.count++;a.gross=sum(a.gross,r.amount);a.fees=sum(a.fees,r.fee);a.net=sum(a.net,r.net);if(r.status==="available")a.availableNet=sum(a.availableNet,r.net);else a.pendingNet=sum(a.pendingNet,r.net);};
function normalize(raw:unknown,range:{start:number;end:number}){
 const r=rec(raw),id=r.id,created=r.created,c=currency(r.currency),amount=r.amount,fee=r.fee,net=r.net,status=r.status;
 if(typeof id!=="string"||!id.startsWith("txn_")||r.object!=="balance_transaction"||!int(created)||created<range.start||created>=range.end||!c||!int(amount)||!int(fee)||!int(net)||amount-fee!==net||(status!=="available"&&status!=="pending"))throw new Error("Movimento Stripe inválido.");
 return {id,created,currency:c,amount,fee,net,status,category:group(r.reporting_category),balanceType:group(r.balance_type)};
}
type Row=ReturnType<typeof normalize>;
export async function collectStripeBalance(range:{start:number;end:number},fetchPage:(cursor?:string)=>Promise<unknown>,maxPages=100){
 const seen=new Set<string>(),all=new Map<string,Total>(),categories=new Map<string,{currency:string;category:string;balanceType:string;total:Total}>(),months=new Map<string,{currency:string;month:string;total:Total}>();
 let cursor:string|undefined;
 const accumulate=(r:Row)=>{const c=all.get(r.currency)??zero();add(c,r);all.set(r.currency,c);
 const key=[r.currency,r.balanceType,r.category].join(":");const a=categories.get(key)??{currency:r.currency,balanceType:r.balanceType,category:r.category,total:zero()};add(a.total,r);categories.set(key,a);
 const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit"}).formatToParts(new Date(r.created*1000));const month=["year","month"].map(k=>parts.find(p=>p.type===k)?.value).join("-");
 const mkey=r.currency+":"+month,m=months.get(mkey)??{currency:r.currency,month,total:zero()};add(m.total,r);months.set(mkey,m);};
 for(let page=0;page<maxPages;page++){
  const response=rec(await fetchPage(cursor));
  if(response.object!=="list"||!Array.isArray(response.data)||typeof response.has_more!=="boolean")throw new Error("Página Stripe inválida.");
  for(const item of response.data){const r=normalize(item,range);if(seen.has(r.id))throw new Error("Movimento Stripe duplicado.");seen.add(r.id);accumulate(r);cursor=r.id;}
  if(!response.has_more)return {count:seen.size,currencies:[...all].map(([currency,total])=>({currency,...total})).sort((a,b)=>a.currency.localeCompare(b.currency)),categories:[...categories.values()].map(v=>({...v.total,currency:v.currency,category:v.category,balanceType:v.balanceType})),months:[...months.values()].map(v=>({...v.total,currency:v.currency,month:v.month})).sort((a,b)=>a.month.localeCompare(b.month))};
  if(!response.data.length)throw new Error("Cursor Stripe vazio.");
 }
 throw new Error("Consulta Stripe incompleta; reduza o período.");
}
export type StripeBalanceReport=Awaited<ReturnType<typeof collectStripeBalance>>;
const statuses=["active","trialing","past_due","unpaid","canceled","incomplete","incomplete_expired","paused"] as const;
type Status=typeof statuses[number];
export async function collectStripeCatalog(fetchPage:(cursor?:string)=>Promise<unknown>,expectedLive:boolean,maxPages=100){
 const catalog=new Map<string,string>();let cursor:string|undefined;
 for(let page=0;page<maxPages;page++){
  const r=rec(await fetchPage(cursor));if(r.object!=="list"||!Array.isArray(r.data)||typeof r.has_more!=="boolean")throw new Error("Catálogo Stripe inválido.");
  for(const raw of r.data){const p=rec(raw),id=p.id,name=p.name;if(typeof id!=="string"||!id.startsWith("prod_")||catalog.has(id)||p.livemode!==expectedLive||typeof name!=="string"||!name.trim()||name.length>160||/@/.test(name))throw new Error("Produto Stripe inválido.");catalog.set(id,name.trim());cursor=id;}
  if(!r.has_more)return catalog;if(!r.data.length)throw new Error("Cursor Stripe vazio.");
 }throw new Error("Catálogo Stripe incompleto.");
}
export async function collectStripeSubscriptions(fetchPage:(cursor?:string)=>Promise<unknown>,expectedLive:boolean,maxPages=100,catalog:ReadonlyMap<string,string>=new Map()){
 const seen=new Set<string>(),byStatus=Object.fromEntries(statuses.map(s=>[s,0])) as Record<Status,number>;
 const byProduct=new Map<string,{count:number;active:number;label:string}>();let cursor:string|undefined;let activeWithCancel=0,unknownProduct=0;
 for(let page=0;page<maxPages;page++){
  const r=rec(await fetchPage(cursor));
  if(r.object!=="list"||!Array.isArray(r.data)||typeof r.has_more!=="boolean")throw new Error("Página de assinaturas Stripe inválida.");
  for(const raw of r.data){const s=rec(raw),id=s.id,status=s.status;
   if(typeof id!=="string"||!id.startsWith("sub_")||seen.has(id)||s.livemode!==expectedLive||!(statuses as readonly unknown[]).includes(status))throw new Error("Assinatura Stripe inválida ou repetida.");
   seen.add(id);cursor=id;byStatus[status as Status]++;
   if(status==="active"&&(s.cancel_at_period_end===true||int(s.cancel_at)))activeWithCancel++;
   // A subscription can contain multiple products. Product names are from an independently verified catalog.
   const items=rec(s.items);if(!Array.isArray(items.data)||items.has_more!==false||!items.data.length){unknownProduct++;continue;}
   const keys=new Set<string>();
   for(const item of items.data){const p=rec(rec(item).price),prod=rec(p.product),id=typeof p.product==="string"?p.product:prod.id,name=typeof id==="string"?catalog.get(id):undefined;
    if(typeof id==="string"&&id.startsWith("prod_")&&typeof name==="string"&&name.length<=160&&name.trim()&&!/@/.test(name)){
      if(keys.has(id))continue;keys.add(id);const entry=byProduct.get(id)??{label:name,count:0,active:0};entry.count++;if(status==="active")entry.active++;byProduct.set(id,entry);
    }else unknownProduct++;
   }
  }
  if(!r.has_more)return {total:seen.size,byStatus,activeWithCancel,unknownProduct,products:[...byProduct.values()].sort((a,b)=>b.count-a.count),churn:null as number|null,mrr:null as number|null};
  if(!r.data.length)throw new Error("Cursor Stripe vazio.");
 }
 throw new Error("Consulta Stripe incompleta.");
}
export type StripeSubscriptionReport=Awaited<ReturnType<typeof collectStripeSubscriptions>>;
export function stripeMinorAmount(value:number,currency:string){
 // Stripe's compatibility currencies ISK/UGX retain two decimal units.
 const digits=["ISK","UGX"].includes(currency)?2:new Intl.NumberFormat("pt-BR",{style:"currency",currency}).resolvedOptions().maximumFractionDigits??2;
 return new Intl.NumberFormat("pt-BR",{style:"currency",currency,minimumFractionDigits:digits,maximumFractionDigits:digits}).format(value/10**digits);
}
