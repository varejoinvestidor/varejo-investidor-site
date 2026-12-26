import React from "react";
import {requirePartnershipRestrictedPage} from "../../../../../../src/publisher/admin/requireAdminPage";
import {lastlinkConfigured} from "../../../../../../src/partnership/lastlink/client";
import {validSalesRange,precedingSalesRange,type SalesReport} from "../../../../../../src/partnership/lastlink/salesReport";
import type {SubscriptionReport} from "../../../../../../src/partnership/lastlink/subscriptionReport";
import {LastlinkDashboard} from "../../../../../../src/partnership/lastlink/reportDashboard";
import {lastlinkSalesSnapshot,lastlinkSubscriptionsSnapshot} from "../../../../../../src/partnership/finance/reportSnapshots.server";
import {snapshotStatus} from "../../../../../../src/partnership/finance/snapshot";
export const dynamic="force-dynamic";
export const maxDuration=60;
const dateNow=()=>{const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());return ["year","month","day"].map(t=>parts.find(p=>p.type===t)?.value).join("-")};
export default async function Page({searchParams}:{searchParams?:{from?:string;to?:string;consult?:string;compare?:string}}){
 const profile=await requirePartnershipRestrictedPage();
 const now=dateNow(),from=typeof searchParams?.from==="string"?searchParams.from:now.slice(0,7)+"-01",to=typeof searchParams?.to==="string"?searchParams.to:now;
 const consult=searchParams?.consult==="1",compare=searchParams?.compare!=="0";let report:SalesReport|null=null,previous:SalesReport|null=null,subscription:SubscriptionReport|null=null,salesError:string|null=null,subError:string|null=null,prevError:string|null=null;let previousRange:{from:string;to:string}|null=null;
 let salesStatus="Consulta ainda não executada.",subscriptionStatus=salesStatus,comparisonStatus:string|null=null;
 if(!validSalesRange(from,to)||to>now){salesError="Informe um período válido de até 366 dias, sem datas futuras.";subError="Período inválido.";}
 else if(!lastlinkConfigured()){salesError="Credencial API do Admin ainda não configurada no servidor.";subError=salesError;}
 else{
  previousRange=precedingSalesRange(from,to);
  const [sale,sub,prev]=await Promise.all([lastlinkSalesSnapshot(profile.id,{from,to},consult),lastlinkSubscriptionsSnapshot(profile.id,now,consult,{from,to,asOf:now}),compare?lastlinkSalesSnapshot(profile.id,previousRange,consult):Promise.resolve(null)]);
  report=sale.data;subscription=sub.data;previous=prev?.data??null;salesError=sale.data?null:sale.error;subError=sub.data?null:sub.error;prevError=prev?.data?null:prev?.error??null;
  salesStatus=snapshotStatus(sale,"Vendas conciliadas.");subscriptionStatus=snapshotStatus(sub,"Assinaturas consultadas.");comparisonStatus=prev?snapshotStatus(prev,"Vendas no período anterior."):null;
 }
 return <LastlinkDashboard {...{now,from,to,compare,report,previous,subscription,salesError,subError,prevError,previousRange,salesStatus,subscriptionStatus,comparisonStatus}}/>;
}
