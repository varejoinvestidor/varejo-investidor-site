import "server-only";
import {fetchSalesPage,fetchSubscriptionsPage,LastlinkError} from "../lastlink/client";
import {collectSalesReport,type SalesReport} from "../lastlink/salesReport";
import {collectSubscriptionReport,type SubscriptionRange,type SubscriptionReport} from "../lastlink/subscriptionReport";
import {stripeFinanceReader} from "./stripeClient";
import {collectStripeBalance,collectStripeCatalog,collectStripeSubscriptions,stripeRange,type StripeBalanceReport,type StripeSubscriptionReport} from "./stripeReport";
import {createReportSnapshotStore} from "./snapshot";

const sales=createReportSnapshotStore<SalesReport>();
const subscriptions=createReportSnapshotStore<SubscriptionReport>();
const balances=createReportSnapshotStore<StripeBalanceReport>();
const stripeSubscriptions=createReportSnapshotStore<StripeSubscriptionReport>();
const lastlinkError=(e:unknown)=> e instanceof LastlinkError?e.message:"Consulta incompleta ou divergente. Não há totais conciliados para esta fonte.";
const scope=(actor:string,parts:(string|undefined)[])=>JSON.stringify([actor,...parts]);

export function lastlinkSalesSnapshot(actor:string,range:{from:string;to:string},refresh:boolean){
  return sales.read(scope(actor,[range.from,range.to]),refresh,
    signal=>collectSalesReport(range,cursor=>fetchSalesPage(range,cursor,signal)),lastlinkError);
}
export function lastlinkSubscriptionsSnapshot(actor:string,now:string,refresh:boolean,range?:SubscriptionRange){
  return subscriptions.read(scope(actor,[now,range?.from,range?.to]),refresh,
    signal=>collectSubscriptionReport(cursor=>fetchSubscriptionsPage(cursor,signal),100,range),lastlinkError);
}
export function stripeBalanceSnapshot(actor:string,mode:"live"|"test",range:{from:string;to:string},refresh:boolean){
  return balances.read(scope(actor,[mode,range.from,range.to]),refresh,async signal=>{
    const reader=await stripeFinanceReader(signal);if(reader.mode!==mode)throw new Error("Ambiente Stripe mudou.");
    const window=stripeRange(range.from,range.to);return collectStripeBalance(window,cursor=>reader.fetchBalance(window,cursor));
  },()=>"Consulta de saldo incompleta ou indisponível.");
}
export function stripeSubscriptionsSnapshot(actor:string,mode:"live"|"test",now:string,refresh:boolean){
  return stripeSubscriptions.read(scope(actor,[mode,now]),refresh,async signal=>{
    const reader=await stripeFinanceReader(signal);if(reader.mode!==mode)throw new Error("Ambiente Stripe mudou.");
    const catalog=await collectStripeCatalog(reader.fetchProducts,reader.mode==="live").catch(()=>new Map<string,string>());
    signal.throwIfAborted();
    return collectStripeSubscriptions(reader.fetchSubscriptions,reader.mode==="live",100,catalog);
  },()=>"Consulta de assinaturas incompleta ou indisponível.");
}
