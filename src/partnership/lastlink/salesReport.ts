/** Lastlink OpenAPI 1.15.0, GET /v1/sales. Project aggregate dimensions only; never buyer identifiers. */
import {createHmac,randomBytes} from "node:crypto";
import {attributedLocale} from "../finance/attribution";
type Rec=Record<string,unknown>;
const obj=(v:unknown):Rec=>v&&typeof v==="object"&&!Array.isArray(v)?v as Rec:{};
const list=(v:unknown)=>Array.isArray(v)?v:[];
export type Amount={count:number;gross:number|null;commission:number|null;affiliate:number|null;newCount:number;renewalCount:number;newRecurringCount:number;newOneTimeCount:number;newUnknownRecurrenceCount:number;newGross:number|null;renewalGross:number|null;newCommission:number|null;renewalCommission:number|null};
const empty=():Amount=>({count:0,gross:0,commission:0,affiliate:0,newCount:0,renewalCount:0,newRecurringCount:0,newOneTimeCount:0,newUnknownRecurrenceCount:0,newGross:0,renewalGross:0,newCommission:0,renewalCommission:0});
const cents=(v:unknown):number|null=>{const x=obj(v);return x.currency==="BRL"&&typeof x.amountCents==="number"&&Number.isSafeInteger(x.amountCents)?x.amountCents:null};
const plus=(a:number|null,b:number|null)=>a===null||b===null?null:Number.isSafeInteger(a+b)?a+b:null;
const safeTitle=(v:unknown)=>typeof v==="string"&&v.trim()&&v.length<=240&&!/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(v)?v.trim():"N/D";
export const ratio=(n:number,d:number):number|null=>d>0?n/d:null;
export function validSalesRange(from:string,to:string){const date=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s+"T00:00:00Z").toISOString().slice(0,10)===s;return date(from)&&date(to)&&from<=to&&Date.parse(to)-Date.parse(from)<=365*86400000;}
export function precedingSalesRange(from:string,to:string){if(!validSalesRange(from,to))throw new Error("Período inválido");const day=86400000,begin=Date.parse(from),span=(Date.parse(to)-begin)+day;return {from:new Date(begin-span).toISOString().slice(0,10),to:new Date(begin-day).toISOString().slice(0,10)};}
const payments:Record<string,string>={credit_card:"Cartão",card:"Cartão","cartão de crédito":"Cartão","cartao de credito":"Cartão",boleto:"Boleto",pix:"Pix",pix_automatic:"Pix Automático",bank_slip:"Boleto",multiple:"Combinado",apple_pay:"Apple Pay",google_pay:"Google Pay"};
const statuses=new Set(["approved","pending","expired","canceled","refunded","partially_refunded","refund_requested","chargeback","unknown"]);
const financeKeys=["affiliate","platformFee","coproducer","couponDiscount","orderBumps","interestPassthrough","buyerInterest"] as const;
type FinanceKey=typeof financeKeys[number];
const knownPeriods:Record<number,string>={1:"Mensal",3:"Trimestral",6:"Semestral",12:"Anual"};
const countryCode=(v:unknown)=>typeof v==="string"&&/^[A-Z]{2}$/.test(v)?v:"N/D";
const currencyCode=(v:unknown)=>typeof v==="string"&&/^[A-Z]{3}$/.test(v)?v:"N/D";
const brtDay=(v:string)=>{const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date(v));return ["year","month","day"].map(k=>parts.find(p=>p.type===k)?.value).join("-");};
function temporaryAffiliateRef(v:unknown,salt:Buffer){
 if(typeof v!=="string")return null;
 const address=v.trim().toLowerCase();
 if(address.length>254||!/^[-a-z0-9_.+]+@[-a-z0-9.]+\.[a-z0-9]+$/.test(address)||address.includes("*"))return null;
 return createHmac("sha256",salt).update(address).digest("hex");
}
function normalize(raw:unknown,salt:Buffer){
 const r=obj(raw),amounts=obj(r.amounts),partners=obj(r.partners),affiliate=obj(partners.affiliate),billing=obj(r.billing),international=obj(r.international),utm=obj(r.utm),id=r.saleId,status=r.status,soldAt=r.soldAt;
 if(typeof id!=="string"||!id||typeof status!=="string"||!statuses.has(status)||typeof soldAt!=="string"||!Number.isFinite(Date.parse(soldAt)))throw new Error("Venda fora do contrato.");
 const productRows=list(r.products);
 const products=productRows.map(p=>safeTitle(typeof p==="string"?p:obj(p).title)).filter(v=>v!=="N/D");
 const productLines=[...productRows,...list(r.orderBumps)].map(p=>({label:safeTitle(typeof p==="string"?p:obj(p).title),amount:cents(obj(p).amount)}));
 const gross=cents(amounts.grossAmount??r.grossAmount);
 const lineGrossComplete=productLines.length>0 && productLines.every(p=>p.label!=="N/D"&&p.amount!==null&&p.amount>=0) && productLines.reduce((n,p)=>n+(p.amount??0),0)===gross;
 const lineGross=lineGrossComplete?productLines:[];
 const type=r.saleType==="Nova venda"||r.saleType==="new"?"new":r.saleType==="Renovação"||r.saleType==="renewal"?"renewal":"unknown";
 const recurrence=billing.recurrenceMonths;
 // Official SaleBilling.recurrenceMonths is null for a one-time charge. An omitted field remains unknown.
 const isRecurring=typeof recurrence==="number"&&Number.isInteger(recurrence)&&recurrence>0;
 const isOneTime=recurrence===null||recurrence===0;
 const offer=safeTitle(typeof r.offer==="string"?r.offer:obj(r.offer).name);
 const method=payments[String(billing.method??r.method).toLowerCase()]??"N/D";
 const currency=r.international===null?"BRL":currencyCode(String(international.displayCurrency).toUpperCase());
 const affiliateRef=temporaryAffiliateRef(affiliate.email,salt);
 const locale=attributedLocale(utm.source,utm.name)??"Não atribuído";
 const country=countryCode(international.buyerCountry);
 return {id,status,day:brtDay(soldAt),type,product:products.join(" + ")||"N/D",offer,method,currency,locale,country,affiliateRef,lineGross,recurrence:isRecurring?(knownPeriods[recurrence]??`${recurrence} meses`):isOneTime?"Compra única":"N/D",isRecurring,isOneTime,gross,commission:cents(amounts.creatorCommission??r.creatorCommission),affiliate:cents(amounts.affiliateCommission??affiliate.commission),hasAffiliate:!!partners.affiliate||!!r.affiliate,finance:{affiliate:cents(amounts.affiliateCommission??affiliate.commission),platformFee:cents(obj(amounts.platformFee).amount),coproducer:cents(obj(amounts.coproducerCommission).amount),couponDiscount:cents(obj(amounts.coupon).discount),orderBumps:cents(obj(amounts.orderBumps).amount),interestPassthrough:cents(amounts.interestPassthrough),buyerInterest:cents(amounts.buyerInterestAdded??amounts.buyerInterest)},hasCoupon:!!obj(amounts.coupon).code,hasUtm:["source","medium","name","term","content","src","sck","vtid"].some(k=>typeof utm[k]==="string"&&Boolean(utm[k])),upgrade:r.planUpgrade===true};
}
type SafeSale=ReturnType<typeof normalize>;
function add(a:Amount,r:SafeSale){a.count++;a.gross=plus(a.gross,r.gross);a.commission=plus(a.commission,r.commission);a.affiliate=plus(a.affiliate,r.affiliate);if(r.type==="new"){a.newCount++;a.newGross=plus(a.newGross,r.gross);a.newCommission=plus(a.newCommission,r.commission);if(r.isRecurring)a.newRecurringCount++;else if(r.isOneTime)a.newOneTimeCount++;else a.newUnknownRecurrenceCount++;}if(r.type==="renewal"){a.renewalCount++;a.renewalGross=plus(a.renewalGross,r.gross);a.renewalCommission=plus(a.renewalCommission,r.commission);}}
export function summarizeSales(raw:unknown[],summary:unknown,range:{from:string;to:string}){const salt=randomBytes(32);try{return summarizeProjected(raw.map(x=>normalize(x,salt)),summary,range);}finally{salt.fill(0);}}
function summarizeProjected(raw:SafeSale[],summary:unknown,range:{from:string;to:string}){
 if(!validSalesRange(range.from,range.to))throw new Error("Período inválido");
 const seen=new Set<string>(),statusGroups=new Map<string,Amount>(),months=new Map<string,Amount>(),days=new Map<string,Amount>(),products=new Map<string,Amount>(),offers=new Map<string,Amount>(),methods=new Map<string,Amount>(),periods=new Map<string,Amount>(),currencies=new Map<string,Amount>(),renewalStatuses=new Map<string,Amount>(),locales=new Map<string,Amount>(),countries=new Map<string,Amount>(),approved=empty();
 const rankedAffiliates=new Map<string,{total:Amount;products:Map<string,Amount>;locales:Map<string,Amount>}>();
 const linesByProduct=new Map<string,{count:number;gross:number}>();let lineCovered=0,affiliateUnresolved=0;let attributed=0,coupon=0,utm=0,upgrades=0;const finance=Object.fromEntries(financeKeys.map(k=>[k,{total:0,known:0}])) as Record<FinanceKey,{total:number;known:number}>;
 const accumulate=(m:Map<string,Amount>,key:string,r:SafeSale)=>{const a=m.get(key)??empty();add(a,r);m.set(key,a);};
 for(const r of raw){if(seen.has(r.id))throw new Error("Venda duplicada na paginação; nenhuma soma exibida.");seen.add(r.id);if(r.day<range.from||r.day>range.to)throw new Error("Venda fora do período.");accumulate(statusGroups,r.status,r);if(r.type==="renewal")accumulate(renewalStatuses,r.status,r);if(r.status!=="approved")continue;add(approved,r);for(const k of financeKeys){const v=r.finance[k];if(v!==null){finance[k].total+=v;finance[k].known++;}}if(r.hasAffiliate)attributed++;if(r.hasCoupon)coupon++;if(r.hasUtm)utm++;if(r.upgrade)upgrades++;accumulate(months,r.day.slice(0,7),r);accumulate(days,r.day,r);accumulate(products,r.product,r);accumulate(offers,r.offer,r);accumulate(methods,r.method,r);accumulate(periods,r.recurrence,r);accumulate(currencies,r.currency,r);accumulate(locales,r.locale,r);accumulate(countries,r.country,r);
 if(r.hasAffiliate){if(!r.affiliateRef)affiliateUnresolved++;else{const a=rankedAffiliates.get(r.affiliateRef)??{total:empty(),products:new Map(),locales:new Map()};add(a.total,r);accumulate(a.products,r.product,r);accumulate(a.locales,r.locale,r);rankedAffiliates.set(r.affiliateRef,a);}}
 if(r.lineGross.length){lineCovered++;const unique=new Map<string,number>();for(const line of r.lineGross)unique.set(line.label,(unique.get(line.label)??0)+(line.amount??0));for(const [label,gross] of unique){const l=linesByProduct.get(label)??{count:0,gross:0};l.count++;l.gross+=gross; if(!Number.isSafeInteger(l.gross))throw new Error("Total de itens inválido.");linesByProduct.set(label,l);}}
 }
 const provider=obj(summary),s=obj(provider.approved);if(typeof s.count!=="number"||s.count!==approved.count||cents(s.amount)!==approved.commission)throw new Error("Totais aprovados não conciliam com o resumo da Lastlink.");
 for(const bucket of ["approved","pending","lost"])if(typeof obj(provider[bucket]).count!=="number")throw new Error("Resumo incompleto.");
 const card=(bucket:string)=>{const x=obj(provider[bucket]);return {count:x.count as number,commission:cents(x.amount)};};
 const entries=(m:Map<string,Amount>)=>Array.from(m,([label,amount])=>({label,...amount}));
 const ranked=(m:Map<string,Amount>)=>entries(m).sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label));
 const allRenewals=entries(renewalStatuses).reduce((n,r)=>n+r.count,0);
 const terminalRenewals=entries(renewalStatuses).filter(r=>["approved","expired","canceled","refunded","partially_refunded","chargeback"].includes(r.label)).reduce((n,r)=>n+r.count,0);
 const cost=(key:string)=>statusGroups.get(key)?.count??0;
 const fullMonths:ReturnType<typeof entries>=[];for(let t=Date.parse(range.from.slice(0,7)+"-01");t<=Date.parse(range.to);){const label=new Date(t).toISOString().slice(0,7);fullMonths.push({label,...(months.get(label)??empty())});const d=new Date(t);d.setUTCMonth(d.getUTCMonth()+1);t=d.getTime();}
 const fullDays:ReturnType<typeof entries>=[];for(let t=Date.parse(range.from);t<=Date.parse(range.to);t+=86400000){const label=new Date(t).toISOString().slice(0,10);fullDays.push({label,...(days.get(label)??empty())});}
 const affiliateRanking=[...rankedAffiliates.values()].sort((a,b)=>b.total.count-a.total.count||(b.total.gross??-1)-(a.total.gross??-1)).map((v,i)=>({label:"Afiliado "+String(i+1).padStart(2,"0"),...v.total,products:ranked(v.products),locales:ranked(v.locales)}));
 const productLines=[...linesByProduct].map(([label,x])=>({label,...x})).sort((a,b)=>b.gross-a.gross);
 return {affiliateRanking,affiliateUnresolved,locales:ranked(locales),countries:ranked(countries),productLines,lineCovered,approved,attributed,total:seen.size,statuses:ranked(statusGroups),months:fullMonths,days:fullDays,products:ranked(products),offers:ranked(offers),methods:ranked(methods),periods:ranked(periods),currencies:ranked(currencies),renewalStatuses:ranked(renewalStatuses),acquisition:{coupon,utm,upgrades,affiliate:attributed},finance:Object.fromEntries(financeKeys.map(k=>[k,{total:finance[k].known===approved.count?finance[k].total:null,observed:finance[k].known?finance[k].total:null,known:finance[k].known}])) as Record<FinanceKey,{total:number|null;observed:number|null;known:number}>,metrics:{averageTicket:approved.count&&approved.gross!==null?Math.round(approved.gross/approved.count):null,averageCommission:approved.count&&approved.commission!==null?Math.round(approved.commission/approved.count):null,approval:ratio(approved.count,seen.size),renewalShare:ratio(approved.renewalCount,approved.count),renewalApproval:ratio(approved.renewalCount,terminalRenewals),allRenewals,terminalRenewals,refunded:cost("refunded"),partiallyRefunded:cost("partially_refunded"),refundRequested:cost("refund_requested"),chargeback:cost("chargeback"),canceled:cost("canceled"),expired:cost("expired")},provider:{approved:card("approved"),pending:card("pending"),lost:card("lost")}};
}
export type SalesReport=ReturnType<typeof summarizeSales>;
/** Explicit date scope, bounded pagination and reconciliation; no partial report. */
export async function collectSalesReport(range:{from:string;to:string},fetchPage:(cursor?:string)=>Promise<unknown>,maxPages=100){
 if(!validSalesRange(range.from,range.to))throw new Error("Período inválido");
 const all:SafeSale[]=[],cursors=new Set<string>();let cursor:string|undefined,summary:unknown;const salt=randomBytes(32);try{
 for(let i=0;i<maxPages;i++){const p=obj(await fetchPage(cursor));if(!Array.isArray(p.data))throw new Error("Resposta de vendas fora do contrato.");if(i===0)summary=p.summary;else if(JSON.stringify(p.summary)!==JSON.stringify(summary))throw new Error("O total mudou entre páginas; consulte novamente.");all.push(...p.data.map(x=>normalize(x,salt)));if(p.nextCursor===null||p.nextCursor===undefined)return summarizeProjected(all,summary,range);if(typeof p.nextCursor!=="string"||!p.nextCursor||cursors.has(p.nextCursor))throw new Error("Cursor inválido.");cursor=p.nextCursor;cursors.add(cursor);}
 throw new Error("Limite de páginas atingido. Reduza o período.");}finally{salt.fill(0);}
}
