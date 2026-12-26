export const networkLabels={facebook:"Facebook",x:"X",instagram:"Instagram",threads:"Threads",youtube:"YouTube",binance:"Binance Square",whatsapp_formiga:"WhatsApp Formiga",whatsapp_lobo:"WhatsApp Lobo"} as const;
export const planLabels={monthly:"Mensal",quarterly:"Trimestral",semiannual:"Semestral",annual:"Anual"} as const;
export type NetworkKey=keyof typeof networkLabels;
export type PlanKey=keyof typeof planLabels;
export type ReviewState="reported"|"verified"|"returned";
export type NetworkMetric={network:NetworkKey;profile_url:string;period:string;followers:number;views:number|null;external_interactions:number|null;posts:number|null;qualified_entries:number|null;review_state:ReviewState};
export type SalesMetric={period:string;currency:"USD"|"BRL";plan:PlanKey;initial_sales:number;renewals:number;eligible_base_cents:number|null;paid_commission_cents:number|null;review_state:ReviewState};
export type Performance={networks:NetworkMetric[];sales:SalesMetric[]};
export const reviewLabels:Record<ReviewState,string>={reported:"Declarado",verified:"Verificado",returned:"Ajustar"};
export function previousMonth(period:string){
 const [year,m]=period.split("-").map(Number);
 return `${m===1?year-1:year}-${String(m===1?12:m-1).padStart(2,"0")}-01`;
}
export function followerChange(row:NetworkMetric,rows:NetworkMetric[]){
 const old=rows.find(x=>x.network===row.network&&x.profile_url===row.profile_url&&x.period===previousMonth(row.period)&&x.review_state!=="returned");
 if(!old||row.review_state==="returned")return null;
 return {delta:row.followers-old.followers,percent:old.followers===0?null:(row.followers-old.followers)/old.followers*100,verified:old.review_state==="verified"&&row.review_state==="verified"};
}
export function salesPeriod(rows:SalesMetric[],period:string,currency:"USD"|"BRL",state:"verified"|"reported"){
 const filtered=rows.filter(x=>x.period===period&&x.currency===currency&&x.review_state===state);
 if(!filtered.length)return null;
 const sum=(key:"eligible_base_cents"|"paid_commission_cents")=>filtered.every(x=>x[key]!==null)?filtered.reduce((a,x)=>a+x[key]!,0):null;
 return {initial:filtered.reduce((a,x)=>a+x.initial_sales,0),renewals:filtered.reduce((a,x)=>a+x.renewals,0),base:sum("eligible_base_cents"),paid:sum("paid_commission_cents"),plans:filtered.length};
}
export function decimalCents(value:string):number|null{
 const raw=value.trim();
 if(!raw)return null;
 if(!/^\d{1,10}([.,]\d{1,2})?$/.test(raw))throw new Error("Valor inválido");
 const [integer,fraction=""]=raw.replace(",",".").split(".");
 const cents=Number(integer)*100+Number(fraction.padEnd(2,"0"));
 if(!Number.isSafeInteger(cents)||cents>1_000_000_000_000)throw new Error("Valor inválido");
 return cents;
}
