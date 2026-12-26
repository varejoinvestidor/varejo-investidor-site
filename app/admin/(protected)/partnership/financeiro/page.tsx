import React from "react";
import {requirePartnershipRestrictedPage} from "../../../../../src/publisher/admin/requireAdminPage";
import {lastlinkConfigured} from "../../../../../src/partnership/lastlink/client";
import {validSalesRange,type SalesReport} from "../../../../../src/partnership/lastlink/salesReport";
import type {SubscriptionReport} from "../../../../../src/partnership/lastlink/subscriptionReport";
import {stripeFinanceMode} from "../../../../../src/partnership/finance/stripeClient";
import type {StripeBalanceReport,StripeSubscriptionReport} from "../../../../../src/partnership/finance/stripeReport";
import {readLinkedRanking} from "../../../../../src/partnership/finance/linkedReader";
import type {LinkedRanking} from "../../../../../src/partnership/finance/linkedRanking";
import {FinanceDashboard} from "../../../../../src/partnership/finance/dashboard";
import {lastlinkSalesSnapshot,lastlinkSubscriptionsSnapshot,stripeBalanceSnapshot,stripeSubscriptionsSnapshot} from "../../../../../src/partnership/finance/reportSnapshots.server";
import {snapshotStatus,withinReportDeadline} from "../../../../../src/partnership/finance/snapshot";
export const dynamic="force-dynamic";
export const maxDuration=60;

export default async function Page({searchParams}:{searchParams?:{from?:string;to?:string;consult?:string}}){
 const profile=await requirePartnershipRestrictedPage();
 const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());const now=["year","month","day"].map(k=>parts.find(p=>p.type===k)?.value).join("-");
 const from=typeof searchParams?.from==="string"?searchParams.from:now.slice(0,7)+"-01",to=typeof searchParams?.to==="string"?searchParams.to:now;
 const consult=searchParams?.consult==="1",valid=validSalesRange(from,to)&&to<=now;
 let lastlink:SalesReport|null=null,subs:SubscriptionReport|null=null,stripe:StripeBalanceReport|null=null,stripeSubs:StripeSubscriptionReport|null=null;
 let linked:LinkedRanking|null=null,linkedState="Consulta ainda não executada. Atualize para ler o ranking nominal; não há cache desta listagem.";
 const mode=stripeFinanceMode();let llState="Consulta ainda não executada.",llSubState=llState,stripeState=llState,stripeSubState=llState;
 if(valid){
  await Promise.all([
   (async()=>{if(!lastlinkConfigured()){llState=llSubState="Credencial de leitura indisponível.";return;}
     const [sales,subscriptions]=await Promise.all([lastlinkSalesSnapshot(profile.id,{from,to},consult),lastlinkSubscriptionsSnapshot(profile.id,now,consult,{from,to,asOf:now})]);
     lastlink=sales.data;subs=subscriptions.data;
     llState=snapshotStatus(sales,"Vendas conciliadas com resumo oficial.");llSubState=snapshotStatus(subscriptions,"Carteira consultada.");})(),
   (async()=>{if(!mode){stripeState=stripeSubState="Credencial de leitura da Stripe ainda não configurada.";return;}
     const [balance,subscriptions]=await Promise.all([stripeBalanceSnapshot(profile.id,mode,{from,to},consult),stripeSubscriptionsSnapshot(profile.id,mode,now,consult)]);
     stripe=balance.data;stripeSubs=subscriptions.data;
     stripeState=snapshotStatus(balance,"Movimentos de saldo paginados.");stripeSubState=snapshotStatus(subscriptions,"Carteira consultada.");})(),
   (async()=>{if(!consult)return;try{linked=await withinReportDeadline(signal=>readLinkedRanking({from,to},signal));
      linkedState="Histórico interno consultado; cobertura independente da API oficial.";
    }catch{linkedState="Base histórica incompleta, indisponível ou acima do prazo operacional.";}})(),
  ]);
 }else llState=llSubState=stripeState=stripeSubState=linkedState="Período inválido.";
 return <FinanceDashboard {...{now,from,to,valid,mode,lastlink,subs,stripe,stripeSubs,llState,llSubState,stripeState,stripeSubState,linked,linkedState}}/>;
}
