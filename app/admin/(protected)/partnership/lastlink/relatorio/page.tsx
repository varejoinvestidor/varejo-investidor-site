import React from "react";
import {requirePartnershipRestrictedPage} from "../../../../../../src/publisher/admin/requireAdminPage";
import {fetchSalesPage,fetchSubscriptionsPage,lastlinkConfigured,LastlinkError} from "../../../../../../src/partnership/lastlink/client";
import {collectSalesReport,validSalesRange,precedingSalesRange,type SalesReport} from "../../../../../../src/partnership/lastlink/salesReport";
import {collectSubscriptionReport,type SubscriptionReport} from "../../../../../../src/partnership/lastlink/subscriptionReport";
import {LastlinkDashboard} from "../../../../../../src/partnership/lastlink/reportDashboard";
export const dynamic="force-dynamic";
export const maxDuration=60;
const dateNow=()=>{const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());return ["year","month","day"].map(t=>parts.find(p=>p.type===t)?.value).join("-")};
const friendlyError=(e:unknown)=>e instanceof LastlinkError?e.message:"Consulta incompleta ou divergente. Não há totais conciliados para esta fonte.";
export default async function Page({searchParams}:{searchParams?:{from?:string;to?:string;consult?:string;compare?:string}}){
 await requirePartnershipRestrictedPage();
 const now=dateNow(),from=typeof searchParams?.from==="string"?searchParams.from:now.slice(0,7)+"-01",to=typeof searchParams?.to==="string"?searchParams.to:now;
 const consult=searchParams?.consult!=="0",compare=searchParams?.compare!=="0";let report:SalesReport|null=null,previous:SalesReport|null=null,subscription:SubscriptionReport|null=null,salesError:string|null=null,subError:string|null=null,prevError:string|null=null;let previousRange:{from:string;to:string}|null=null;
 if(consult){if(!validSalesRange(from,to)||to>now){salesError="Informe um período válido de até 366 dias, sem datas futuras.";subError="Período inválido.";}
 else if(!lastlinkConfigured()){salesError="Credencial API do Admin ainda não configurada no servidor.";subError=salesError;}
 else{previousRange=precedingSalesRange(from,to);const tasks=await Promise.allSettled([collectSalesReport({from,to},c=>fetchSalesPage({from,to},c)),collectSubscriptionReport(fetchSubscriptionsPage,100,{from,to,asOf:now}),compare?collectSalesReport(previousRange,c=>fetchSalesPage(previousRange!,c)):Promise.resolve(null)]);
 const [sale,sub,prev]=tasks;if(sale.status==="fulfilled")report=sale.value;else salesError=friendlyError(sale.reason);if(sub.status==="fulfilled")subscription=sub.value;else subError=friendlyError(sub.reason);if(prev.status==="fulfilled")previous=prev.value;else prevError=friendlyError(prev.reason);}}
 return <LastlinkDashboard {...{now,from,to,compare,report,previous,subscription,salesError,subError,prevError,previousRange}}/>;
}
