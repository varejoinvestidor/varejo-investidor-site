import React from "react";
import {requirePartnershipRestrictedPage} from "../../../../../src/publisher/admin/requireAdminPage";
import {fetchSalesPage,fetchSubscriptionsPage,lastlinkConfigured} from "../../../../../src/partnership/lastlink/client";
import {collectSalesReport,validSalesRange,type SalesReport} from "../../../../../src/partnership/lastlink/salesReport";
import {collectSubscriptionReport,type SubscriptionReport} from "../../../../../src/partnership/lastlink/subscriptionReport";
import {stripeFinanceMode,stripeFinanceReader} from "../../../../../src/partnership/finance/stripeClient";
import {collectStripeBalance,collectStripeSubscriptions,collectStripeCatalog,stripeRange,type StripeBalanceReport,type StripeSubscriptionReport} from "../../../../../src/partnership/finance/stripeReport";
import {readLinkedRanking} from "../../../../../src/partnership/finance/linkedReader";
import type {LinkedRanking} from "../../../../../src/partnership/finance/linkedRanking";
import {FinanceDashboard} from "../../../../../src/partnership/finance/dashboard";
export const dynamic="force-dynamic";
export const maxDuration=60;

export default async function Page({searchParams}:{searchParams?:{from?:string;to?:string;consult?:string}}){
 await requirePartnershipRestrictedPage();
 const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());const now=["year","month","day"].map(k=>parts.find(p=>p.type===k)?.value).join("-");
 const from=typeof searchParams?.from==="string"?searchParams.from:now.slice(0,7)+"-01",to=typeof searchParams?.to==="string"?searchParams.to:now;
 const consult=searchParams?.consult!=="0",valid=validSalesRange(from,to)&&to<=now;
 let lastlink:SalesReport|null=null,subs:SubscriptionReport|null=null,stripe:StripeBalanceReport|null=null,stripeSubs:StripeSubscriptionReport|null=null;
 let linked:LinkedRanking|null=null,linkedState="Consulta ainda não executada.";
 const mode=stripeFinanceMode();let llState="Consulta ainda não executada.",llSubState=llState,stripeState=llState,stripeSubState=llState;
 if(consult&&valid){
  const lastlinkTasks=async()=>{if(!lastlinkConfigured()){llState=llSubState="Credencial de leitura indisponível.";return;}
   const [sales,subscriptions]=await Promise.allSettled([collectSalesReport({from,to},c=>fetchSalesPage({from,to},c)),collectSubscriptionReport(fetchSubscriptionsPage,100,{from,to,asOf:now})]);
   if(sales.status==="fulfilled"){lastlink=sales.value;llState="Vendas conciliadas com resumo oficial.";}else llState="Consulta de vendas indisponível ou divergente.";
   if(subscriptions.status==="fulfilled"){subs=subscriptions.value;llSubState="Carteira atual consultada.";}else llSubState="Consulta de assinaturas indisponível ou incompleta.";};
  const stripeTasks=async()=>{if(!mode){stripeState=stripeSubState="Credencial de leitura da Stripe ainda não configurada.";return;}
   try{const reader=await stripeFinanceReader();const [balance,subscriptions]=await Promise.allSettled([collectStripeBalance(stripeRange(from,to),c=>reader.fetchBalance(stripeRange(from,to),c)),(async()=>{const catalog=await collectStripeCatalog(reader.fetchProducts,reader.mode==="live").catch(()=>new Map<string,string>());return collectStripeSubscriptions(reader.fetchSubscriptions,reader.mode==="live",100,catalog);})()]);
    if(balance.status==="fulfilled"){stripe=balance.value;stripeState="Movimentos de saldo paginados.";}else stripeState="Consulta de saldo incompleta ou indisponível.";
    if(subscriptions.status==="fulfilled"){stripeSubs=subscriptions.value;stripeSubState="Carteira atual consultada.";}else stripeSubState="Consulta de assinaturas incompleta ou indisponível.";
   }catch{stripeState=stripeSubState="Conta ou escopo de leitura Stripe não validado.";}}
  await Promise.all([lastlinkTasks(),stripeTasks(),(async()=>{try{linked=await readLinkedRanking({from,to});linkedState="Histórico interno consultado; cobertura independente da API oficial.";}catch{linkedState="Base histórica incompleta ou indisponível.";}})()]);
 }
 return <FinanceDashboard {...{now,from,to,valid,mode,lastlink,subs,stripe,stripeSubs,llState,llSubState,stripeState,stripeSubState,linked,linkedState}}/>;
}
