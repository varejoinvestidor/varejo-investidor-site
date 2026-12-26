/** Lastlink OpenAPI 1.15.0, GET /v1/sales. No buyer fields leave this module. */
type Rec=Record<string,unknown>;
const obj=(v:unknown):Rec=>v&&typeof v==="object"&&!Array.isArray(v)?v as Rec:{};
const list=(v:unknown)=>Array.isArray(v)?v:[];
export type Amount={count:number;gross:number|null;commission:number|null;affiliate:number|null;newCount:number;renewalCount:number};
const empty=():Amount=>({count:0,gross:0,commission:0,affiliate:0,newCount:0,renewalCount:0});
const cents=(v:unknown):number|null=>{const x=obj(v);return x.currency==="BRL"&&typeof x.amountCents==="number"&&Number.isSafeInteger(x.amountCents)?x.amountCents:null};
const plus=(a:number|null,b:number|null)=>a===null||b===null?null:a+b;
export function validSalesRange(from:string,to:string){const date=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s+"T00:00:00Z").toISOString().slice(0,10)===s;return date(from)&&date(to)&&from<=to&&Date.parse(to)-Date.parse(from)<=365*86400000;}
function normalize(raw:unknown){
 const r=obj(raw),amounts=obj(r.amounts),partners=obj(r.partners),affiliate=obj(partners.affiliate),id=r.saleId,status=r.status,soldAt=r.soldAt;
 if(typeof id!=="string"||!id||typeof status!=="string"||typeof soldAt!=="string"||!Number.isFinite(Date.parse(soldAt)))throw new Error("Venda fora do contrato.");
 const products=list(r.products).map(p=>typeof p==="string"?p:obj(p).title).filter((v):v is string=>typeof v==="string"&&v.length>0);
 return {id,status,day:soldAt.slice(0,10),type:r.saleType==="Nova venda"||r.saleType==="new"?"new":r.saleType==="Renovação"||r.saleType==="renewal"?"renewal":"unknown",product:products.join(" + ")||"N/D",gross:cents(amounts.grossAmount??r.grossAmount),commission:cents(amounts.creatorCommission??r.creatorCommission),affiliate:cents(amounts.affiliateCommission??affiliate.commission),hasAffiliate:!!partners.affiliate||!!r.affiliate};
}
type SafeSale=ReturnType<typeof normalize>;
function add(a:Amount,r:SafeSale){a.count++;a.gross=plus(a.gross,r.gross);a.commission=plus(a.commission,r.commission);a.affiliate=plus(a.affiliate,r.affiliate);if(r.type==="new")a.newCount++;if(r.type==="renewal")a.renewalCount++;}
export function summarizeSales(raw:unknown[],summary:unknown,range:{from:string;to:string}){return summarizeProjected(raw.map(normalize),summary,range);}
function summarizeProjected(raw:SafeSale[],summary:unknown,range:{from:string;to:string}){
 if(!validSalesRange(range.from,range.to))throw new Error("Período inválido");
 const seen=new Set<string>(),statuses=new Map<string,Amount>(),months=new Map<string,Amount>(),products=new Map<string,Amount>(),approved=empty();let attributed=0;
 for(const r of raw){if(seen.has(r.id))throw new Error("Venda duplicada na paginação; nenhuma soma exibida.");seen.add(r.id);if(r.day<range.from||r.day>range.to)throw new Error("Venda fora do período.");const a=statuses.get(r.status)??empty();add(a,r);statuses.set(r.status,a);if(r.status!=="approved")continue;add(approved,r);if(r.hasAffiliate)attributed++;const month=r.day.slice(0,7);const m=months.get(month)??empty();add(m,r);months.set(month,m);const p=products.get(r.product)??empty();add(p,r);products.set(r.product,p);}
 const provider=obj(summary),s=obj(provider.approved);if(typeof s.count!=="number"||s.count!==approved.count||cents(s.amount)!==approved.commission)throw new Error("Totais aprovados não conciliam com o resumo da Lastlink.");
 for(const bucket of ["approved","pending","lost"])if(typeof obj(provider[bucket]).count!=="number")throw new Error("Resumo incompleto.");
 const card=(bucket:string)=>{const x=obj(provider[bucket]);return {count:x.count as number,commission:cents(x.amount)};};
 const entries=(m:Map<string,Amount>)=>Array.from(m,([label,amount])=>({label,...amount}));
 return {approved,attributed,total:seen.size,statuses:entries(statuses),months:entries(months).sort((a,b)=>a.label.localeCompare(b.label)),products:entries(products).sort((a,b)=>b.count-a.count),provider:{approved:card("approved"),pending:card("pending"),lost:card("lost")}};
}
export type SalesReport=ReturnType<typeof summarizeSales>;
/** Explicit date scope, bounded pagination and reconciliation; no partial report. */
export async function collectSalesReport(range:{from:string;to:string},fetchPage:(cursor?:string)=>Promise<unknown>,maxPages=100){
 if(!validSalesRange(range.from,range.to))throw new Error("Período inválido");
 const all:SafeSale[]=[],cursors=new Set<string>();let cursor:string|undefined,summary:unknown;
 for(let i=0;i<maxPages;i++){const p=obj(await fetchPage(cursor));if(!Array.isArray(p.data))throw new Error("Resposta de vendas fora do contrato.");if(i===0)summary=p.summary;else if(JSON.stringify(p.summary)!==JSON.stringify(summary))throw new Error("O total mudou entre páginas; consulte novamente.");all.push(...p.data.map(normalize));if(p.nextCursor===null||p.nextCursor===undefined)return summarizeProjected(all,summary,range);if(typeof p.nextCursor!=="string"||!p.nextCursor||cursors.has(p.nextCursor))throw new Error("Cursor inválido.");cursor=p.nextCursor;cursors.add(cursor);}
 throw new Error("Limite de páginas atingido. Reduza o período.");
}
