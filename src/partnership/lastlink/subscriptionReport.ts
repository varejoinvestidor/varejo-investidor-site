const statuses=["PENDING","ACTIVE","PAST_DUE","CANCELLATION_REQUESTED","CANCELLED","EXPIRED"] as const;
type Status=typeof statuses[number];
const rec=(v:unknown):Record<string,unknown>=>v!==null&&typeof v==="object"&&!Array.isArray(v)?v as Record<string,unknown>:{};
/** Keep only in-memory aggregate counters; subscription IDs are used exclusively to detect duplicates. */
export async function collectSubscriptionReport(fetchPage:(cursor?:string)=>Promise<unknown>,maxPages=100){
 const byStatus=Object.fromEntries(statuses.map(s=>[s,0])) as Record<Status,number>;
 const byProduct=new Map<string,number>(),byPeriod=new Map<string,number>(),seen=new Set<string>(),cursors=new Set<string>();
 let cursor:string|undefined;
 for(let i=0;i<maxPages;i++){
  const page=rec(await fetchPage(cursor));if(!Array.isArray(page.data))throw new Error("Resposta inválida.");
  for(const item of page.data){const row=rec(item);const id=row.subscriptionId,s=row.status;
   if(typeof id!=="string"||!id||typeof s!=="string"||!statuses.includes(s as Status)||seen.has(id))throw new Error("Assinatura inválida ou repetida.");
   seen.add(id);byStatus[s as Status]++;
   const product=typeof row.productName==="string"&&row.productName.trim()?row.productName:"N/D";
   byProduct.set(product,(byProduct.get(product)??0)+1);
   const period=typeof row.recurrency==="number"&&Number.isInteger(row.recurrency)&&row.recurrency>0?String(row.recurrency)+" meses":"N/D";
   byPeriod.set(period,(byPeriod.get(period)??0)+1);
  }
  if(page.nextCursor===null||page.nextCursor===undefined)return {total:seen.size,byStatus,byProduct:[...byProduct],byPeriod:[...byPeriod]};
  if(typeof page.nextCursor!=="string"||!page.nextCursor||cursors.has(page.nextCursor))throw new Error("Cursor inválido.");
  cursor=page.nextCursor;cursors.add(cursor);
 }
 throw new Error("Consulta incompleta.");
}
