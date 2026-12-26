import {partnershipDb} from "../db";
import {rankLinkedCharges} from "./linkedRanking";
type Rec=Record<string,unknown>;
/** Admin-only, bounded and checked read of legacy approved charges; no raw/buyer fields. */
export async function readLinkedRanking(range:{from:string;to:string},signal?:AbortSignal){
 const gate=await partnershipDb(true);if(!gate.db)throw new Error("Base histórica indisponível.");
 const db=gate.db,from=range.from+"T00:00:00-03:00",to=range.to+"T23:59:59.999-03:00";
 async function orders(){const rows:Rec[]=[];let expected:number|null=null;
  for(let offset=0;offset<10000;offset+=500){
   signal?.throwIfAborted();
   const query=db.from("partnership_lastlink_orders").select("id,product,paid_at,status_raw,payment_status,refunded,chargeback,renewal,is_test,currency,gross_amount,affiliate_commission,partner_id,leader_id,link_status",{count:"exact"}).gte("paid_at",from).lte("paid_at",to).eq("is_test",false).order("id").range(offset,offset+499);
   const q=await (signal?query.abortSignal(signal):query);
   if(q.error||q.count==null||!q.data||expected!==null&&expected!==q.count)throw new Error("Base histórica incompleta.");
   expected=q.count;rows.push(...q.data);if(rows.length===expected)return rows;if(!q.data.length||rows.length>expected)throw new Error("Base histórica incompleta.");
  }throw new Error("Limite de registros históricos.");
 }
 const data=await orders(),ids=[...new Set(data.flatMap(o=>[o.partner_id,o.leader_id]).filter((v):v is string=>typeof v==="string"&&/^[a-f0-9-]{36}$/i.test(v)))];
 const partners:Rec[]=[];for(let i=0;i<ids.length;i+=100){signal?.throwIfAborted();const query=db.from("partnership_partners").select("id,name,kind").in("id",ids.slice(i,i+100));const q=await (signal?query.abortSignal(signal):query);if(q.error||!q.data)throw new Error("Cadastro comercial indisponível.");partners.push(...q.data);}
 return rankLinkedCharges(data,partners);
}
