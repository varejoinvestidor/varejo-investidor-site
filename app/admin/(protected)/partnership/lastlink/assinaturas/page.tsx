import Link from "next/link";
import {requirePartnershipRestrictedPage} from "../../../../../../src/publisher/admin/requireAdminPage";
import {fetchSubscriptionsPage,LastlinkError,lastlinkConfigured} from "../../../../../../src/partnership/lastlink/client";
import {collectSubscriptionReport} from "../../../../../../src/partnership/lastlink/subscriptionReport";
export const dynamic="force-dynamic";
const labels={PENDING:"Pendentes",ACTIVE:"Ativas",PAST_DUE:"Em atraso",CANCELLATION_REQUESTED:"Cancelamento solicitado",CANCELLED:"Canceladas",EXPIRED:"Expiradas"};
export default async function Page({searchParams}:{searchParams?:{consult?:string}}){
 await requirePartnershipRestrictedPage();
 let report:Awaited<ReturnType<typeof collectSubscriptionReport>>|null=null,error:string|null=null;
 if(searchParams?.consult==="1"){
  if(!lastlinkConfigured())error="Credencial não configurada.";
  else try{report=await collectSubscriptionReport(fetchSubscriptionsPage);}catch(e){error=e instanceof LastlinkError?e.message:"Consulta incompleta; não há totais conciliados.";}
 }
 return <main className="space-y-6"><Link href="/admin/partnership/lastlink">← Lastlink</Link> <Link href="/admin/partnership/elite-access" className="underline">Controle de vencimentos Elite</Link><h1 className="font-serif text-3xl">Assinaturas: visão agregada</h1><p>Produtos próprios da conta. Consulta em tempo real, sem cadastro de compradores, contatos, documentos ou identificadores no Admin. Não representa repasses ou receita futura garantida.</p>
 <form method="get"><input type="hidden" name="consult" value="1"/><button className="rounded border px-4 py-2">Consultar assinaturas</button></form>
 {error&&<p role="alert">{error} N/D.</p>}
 {report&&<><p>Total de assinaturas: {report.total}</p><section className="grid gap-3 md:grid-cols-3">{Object.entries(report.byStatus).map(([k,v])=><article className="admin-panel p-4" key={k}><p>{labels[k as keyof typeof labels]}</p><b className="text-xl">{v}</b></article>)}</section>{([["Por produto",report.byProduct],["Por recorrência",report.byPeriod]] as const).map(([k,rows])=><section key={k} className="admin-panel p-4"><h2>{k}</h2>{rows.map(([label,count])=><p key={label}>{label}: {count}</p>)}</section>)}</>}
 </main>
}
