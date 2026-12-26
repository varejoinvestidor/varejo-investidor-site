import Link from "next/link";
import {requirePartnershipRestrictedPage} from "../../../../../../src/publisher/admin/requireAdminPage";
import {lastlinkConfigured} from "../../../../../../src/partnership/lastlink/client";
import type {SubscriptionReport} from "../../../../../../src/partnership/lastlink/subscriptionReport";
import {lastlinkSubscriptionsSnapshot} from "../../../../../../src/partnership/finance/reportSnapshots.server";
import {snapshotStatus} from "../../../../../../src/partnership/finance/snapshot";
export const dynamic="force-dynamic";
const labels={PENDING:"Pendentes",ACTIVE:"Ativas",PAST_DUE:"Em atraso",CANCELLATION_REQUESTED:"Cancelamento solicitado",CANCELLED:"Canceladas",EXPIRED:"Expiradas"};
export default async function Page({searchParams}:{searchParams?:{consult?:string}}){
 const profile=await requirePartnershipRestrictedPage();
 let report:SubscriptionReport|null=null,error:string|null=null,status="Consulta ainda não executada.";
 const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
 const now=["year","month","day"].map(k=>parts.find(p=>p.type===k)?.value).join("-");
 if(!lastlinkConfigured())error="Credencial não configurada.";
 else {const snapshot=await lastlinkSubscriptionsSnapshot(profile.id,now,searchParams?.consult==="1");report=snapshot.data;error=report?null:snapshot.error;status=snapshotStatus(snapshot,"Assinaturas consultadas.");}
 return <main className="space-y-6"><Link href="/admin/partnership/lastlink">← Lastlink</Link> <Link href="/admin/partnership/elite-access" className="underline">Controle de vencimentos Elite</Link><h1 className="font-serif text-3xl">Assinaturas: visão agregada</h1><p>Produtos próprios da conta. Consulta sob demanda, retrato agregado temporário, sem cadastro de compradores, contatos, documentos ou identificadores no Admin. Não representa repasses ou receita futura garantida.</p>
 <form method="get"><input type="hidden" name="consult" value="1"/><button className="rounded border px-4 py-2">Consultar assinaturas</button></form>
 <p role="status">{status}</p>
 {error&&<p role="alert">{error} N/D.</p>}
 {report&&<><p>Total de assinaturas: {report.total}</p><section className="grid gap-3 md:grid-cols-3">{Object.entries(report.byStatus).map(([k,v])=><article className="admin-panel p-4" key={k}><p>{labels[k as keyof typeof labels]}</p><b className="text-xl">{v}</b></article>)}</section>{([["Por produto",report.byProduct],["Por recorrência",report.byPeriod]] as const).map(([k,rows])=><section key={k} className="admin-panel p-4"><h2>{k}</h2>{rows.map(([label,count])=><p key={label}>{label}: {count}</p>)}</section>)}</>}
 </main>
}
