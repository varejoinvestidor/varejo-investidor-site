export const subscriptionStatuses=["PENDING","ACTIVE","PAST_DUE","CANCELLATION_REQUESTED","CANCELLED","EXPIRED"] as const;
type Status=typeof subscriptionStatuses[number];
export type Counts=Record<Status,number>;
const statuses=subscriptionStatuses;
const rec=(v:unknown):Record<string,unknown>=>v!==null&&typeof v==="object"&&!Array.isArray(v)?v as Record<string,unknown>:{};
const counts=()=>Object.fromEntries(statuses.map(s=>[s,0])) as Counts;
const total=(c:Counts)=>Object.values(c).reduce((a,b)=>a+b,0);
const dateInBrt=(v:unknown):string|null=>{if(typeof v!=="string"||!Number.isFinite(Date.parse(v)))return null;const p=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date(v));return ["year","month","day"].map(t=>p.find(x=>x.type===t)?.value).join("-");};
const ratio=(n:number,d:number)=>d>0?n/d:null;
const details=(m:Map<string,Counts>)=>[...m].map(([label,byStatus])=>({label,total:total(byStatus),byStatus,active:byStatus.ACTIVE,terminated:byStatus.CANCELLED+byStatus.EXPIRED}));
const add=(m:Map<string,Counts>,label:string,status:Status)=>{const c=m.get(label)??counts();c[status]++;m.set(label,c);};
const title=(v:unknown)=>typeof v==="string"&&v.trim()&&v.length<=240&&!/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(v)?v.trim():"N/D";
export type SubscriptionRange={from:string;to:string;asOf:string};
/** No persistent keys, customer fields or row-level details. Status now is not historical churn. */
export async function collectSubscriptionReport(fetchPage:(cursor?:string)=>Promise<unknown>,maxPages=100,range?:SubscriptionRange){
 const byStatus=counts(),byProduct=new Map<string,Counts>(),byPeriod=new Map<string,Counts>(),byMethod=new Map<string,Counts>(),byCohort=new Map<string,Counts>(),seen=new Set<string>(),cursors=new Set<string>();
 const asOf=range?.asOf??dateInBrt(new Date().toISOString())!,dueBuckets={overdue:0,next7:0,next30:0,next90:0,later:0,missing:0};let cursor:string|undefined,creations=0,missingCreatedAt=0,activeMissingBilling=0;
 for(let i=0;i<maxPages;i++){
  const page=rec(await fetchPage(cursor));if(!Array.isArray(page.data))throw new Error("Resposta inválida.");
  for(const item of page.data){const row=rec(item);const id=row.subscriptionId,s=row.status;
   if(typeof id!=="string"||!id||typeof s!=="string"||!statuses.includes(s as Status)||seen.has(id))throw new Error("Assinatura inválida ou repetida.");
   const status=s as Status;seen.add(id);byStatus[status]++;
   const product=title(row.productName),period=typeof row.recurrency==="number"&&Number.isInteger(row.recurrency)&&row.recurrency>0?String(row.recurrency)+" meses":"N/D",method=row.paymentMethod==="card"?"Cartão":row.paymentMethod==="pix"?"Pix":row.paymentMethod==="other"?"Outro":"N/D";
   add(byProduct,product,status);add(byPeriod,period,status);add(byMethod,method,status);
   const created=dateInBrt(row.createdAt);if(!created||created>asOf)missingCreatedAt++;else{add(byCohort,created.slice(0,7),status);if(range&&created>=range.from&&created<=range.to)creations++;}
   if(status==="ACTIVE"){
    const due=typeof row.nextBillingAt==="string"&&/^\d{4}-\d{2}-\d{2}T00:00:00(?:\.\d+)?Z$/.test(row.nextBillingAt)&&Number.isFinite(Date.parse(row.nextBillingAt))?row.nextBillingAt.slice(0,10):dateInBrt(row.nextBillingAt);if(!due){dueBuckets.missing++;activeMissingBilling++;}else{const delta=(Date.parse(due)-Date.parse(asOf))/86400000;if(delta<0)dueBuckets.overdue++;else if(delta<7)dueBuckets.next7++;else if(delta<30)dueBuckets.next30++;else if(delta<90)dueBuckets.next90++;else dueBuckets.later++;}
   }
  }
  if(page.nextCursor===null||page.nextCursor===undefined){
   const terminated=byStatus.CANCELLED+byStatus.EXPIRED,classified=seen.size-byStatus.PENDING;
   const cohorts=details(byCohort).sort((a,b)=>a.label.localeCompare(b.label)).map(c=>({...c,activeShare:ratio(c.active,c.total-c.byStatus.PENDING),terminatedShare:ratio(c.terminated,c.total-c.byStatus.PENDING)}));
   return {asOf,total:seen.size,byStatus,byProduct:details(byProduct).map(c=>[c.label,c.total] as [string,number]),byPeriod:details(byPeriod).map(c=>[c.label,c.total] as [string,number]),products:details(byProduct).sort((a,b)=>b.total-a.total),periods:details(byPeriod).sort((a,b)=>b.total-a.total),methods:details(byMethod).sort((a,b)=>b.total-a.total),cohorts,missingCreatedAt,creationsInRange:range&&missingCreatedAt===0?creations:null,dueBuckets,activeMissingBilling,metrics:{activeShare:ratio(byStatus.ACTIVE,classified),terminatedShare:ratio(terminated,classified),pastDueShare:ratio(byStatus.PAST_DUE,classified),next30:dueBuckets.next7+dueBuckets.next30,terminated,churn:null as number|null,retention:null as number|null}};
  }
  if(typeof page.nextCursor!=="string"||!page.nextCursor||cursors.has(page.nextCursor))throw new Error("Cursor inválido.");cursor=page.nextCursor;cursors.add(cursor);
 }
 throw new Error("Consulta incompleta.");
}
export type SubscriptionReport=Awaited<ReturnType<typeof collectSubscriptionReport>>;
