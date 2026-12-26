import Link from "next/link";
import {requirePartnershipRestrictedPage} from "../../../../../../src/publisher/admin/requireAdminPage";
import {fetchSalesPage,lastlinkConfigured,LastlinkError} from "../../../../../../src/partnership/lastlink/client";
import {collectSalesReport,validSalesRange,type SalesReport} from "../../../../../../src/partnership/lastlink/salesReport";
export const dynamic="force-dynamic";
const money=(v:number|null)=>v===null?"N/D":new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(v/100);
export default async function Page({searchParams}:{searchParams?:{from?:string;to?:string;consult?:string}}){
 await requirePartnershipRestrictedPage();
 const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());const now=["year","month","day"].map(t=>parts.find(p=>p.type===t)?.value).join("-");
 const from=searchParams?.from??now.slice(0,7)+"-01",to=searchParams?.to??now;
 let report:SalesReport|null=null,error:string|null=null;
 if(searchParams?.consult==="1"){
  if(!validSalesRange(from,to))error="Informe um período válido de até 366 dias.";
  else if(!lastlinkConfigured())error="Credencial API do Admin ainda não configurada no servidor.";
  else try{report=await collectSalesReport({from,to},cursor=>fetchSalesPage({from,to},cursor));}
  catch(e){error=e instanceof LastlinkError?e.message:"Não foi possível conciliar o relatório completo. Consulte novamente ou reduza o período.";}
 }
 return <main className="space-y-6"><Link href="/admin/partnership/lastlink">← Lastlink</Link><h1 className="font-serif text-3xl">Vendas oficiais · Lastlink</h1><p className="text-sm text-paper/70">Consulta direta /v1/sales, por data de venda no fuso de Brasília. Inclui checkout e renovação. Não somar com cobranças API. Não registra clientes, não altera pagamentos nem atribui comissão.</p>
 <form className="admin-panel flex flex-wrap items-end gap-3 p-4" method="get"><input type="hidden" name="consult" value="1"/><label>Desde<input type="date" name="from" defaultValue={from} required className="block rounded bg-transparent border p-2"/></label><label>Até<input type="date" name="to" defaultValue={to} required className="block rounded bg-transparent border p-2"/></label><button className="rounded border px-4 py-2" type="submit">Consultar Lastlink</button></form>
 {error&&<p role="alert" className="admin-panel p-4">{error} Dados indisponíveis (N/D), nunca zero presumido.</p>}
 {report&&<><div className="grid gap-3 md:grid-cols-3">{[["Vendas aprovadas",report.approved.count],["Bruto aprovado",money(report.approved.gross)],["Comissão do produtor aprovada",money(report.approved.commission)],["Novas aprovadas",report.approved.newCount],["Renovações aprovadas",report.approved.renewalCount],["Com indicação identificada",report.attributed]].map(([k,v])=><article key={k} className="admin-panel p-4"><p className="text-sm text-paper/70">{k}</p><b className="text-2xl">{v}</b></article>)}</div>
 <p>Registros conciliados: {report.total}. Pendentes: {report.provider.pending.count} · comissão potencial {money(report.provider.pending.commission)}. Perdidos: {report.provider.lost.count}. Comissão aprovada não comprova repasse.</p>
 {([["Evolução por mês",report.months],["Produtos (combinação por venda)",report.products],["Status",report.statuses]] as const).map(([title,rows])=><section key={title} className="admin-panel p-4"><h2 className="font-serif text-xl">{title}</h2><div className="overflow-x-auto"><table className="w-full min-w-[540px] text-sm"><thead><tr><th className="text-start">Grupo</th><th>Quantidade</th><th>Bruto</th><th>Comissão produtor</th></tr></thead><tbody>{rows.map(x=><tr key={x.label} className="border-t border-line/20"><th className="text-start py-2">{x.label}</th><td>{x.count}</td><td>{money(x.gross)}</td><td>{money(x.commission)}</td></tr>)}</tbody></table></div></section>)}
 </>}
 <p className="text-xs text-paper/65">Identificadores mascarados não permitem relacionar vendas a um afiliado individual. Não usar semelhança de e-mail para atribuição. As condições informadas são históricas.</p></main>
}
