import Link from "next/link";
import { requireAdminPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";
import { ActionForm,Field } from "../../../../../src/partnership/ui";
import { registerAffiliate,changeAffiliateStatus,reviewAffiliateStep,reviewAffiliateTicket,reviewPerformanceMetric } from "../../../../../src/partners/onboarding/actions";
import {networkLabels,planLabels,reviewLabels,type NetworkMetric,type SalesMetric} from "../../../../../src/partners/onboarding/performance";
import {money} from "../../../../../src/partners/onboarding/eliteCommercial";
import journey from "../../../../../src/partners/onboarding/journey.json";
export const dynamic="force-dynamic";
type Account={id:string;name:string;email:string;country:string;locale:string;status:string;kit_released:boolean;auth_user_id:string|null};
type Progress={account_id:string;step_id:string;submitted_at:string|null;verified_at:string|null};
type Network={account_id:string;network:string;public_url:string;updated_at:string};
type AdminNetworkMetric=NetworkMetric&{id:string;account_id:string;updated_at:string};
type AdminSalesMetric=SalesMetric&{id:string;account_id:string;updated_at:string};
type Ticket={id:string;account_id:string;category:string;summary:string;state:string;created_at:string};
const labels:Record<string,string>={pending:"Pendente",approved:"Aprovado",suspended:"Suspenso",rejected:"Rejeitado"};
function Confirm({text}:{text:string}){return <label className="flex items-start gap-2 text-sm text-paper/80"><input name="review_confirm" value="yes" type="checkbox" required/>{text}</label>}
export default async function Page({searchParams}:{searchParams?:{status?:string;locale?:string;page?:string;month?:string}}){
 await requireAdminPage();
 const db=createPublisherServiceClient();
 const allowed=["pending","approved","suspended","rejected"] as const;
 const selected=allowed.includes(searchParams?.status as typeof allowed[number])?searchParams!.status!:"all";
 const locale=typeof searchParams?.locale==="string"&&/^[a-z]{2,3}(-[a-zA-Z0-9]{2,8}){0,2}$/.test(searchParams.locale)?searchParams.locale:"";
 const rawPage=typeof searchParams?.page==="string"?Number(searchParams.page):1;
 const page=Number.isSafeInteger(rawPage)&&rawPage>=1&&rawPage<=10000?rawPage:1;
 const pageSize=25;
 const monthCandidate=typeof searchParams?.month==="string"?searchParams.month:"";
 const month=/^\d{4}-(0[1-9]|1[0-2])$/.test(monthCandidate)?monthCandidate:new Date().toISOString().slice(0,7);
 const period=month+"-01";
 let query=db?.from("affiliate_portal_accounts").select("id,name,email,country,locale,status,kit_released,auth_user_id",{count:"exact"});
 if(query&&selected!=="all")query=query.eq("status",selected);
 if(query&&locale)query=query.eq("locale",locale);
 const [acct,...counts]=await Promise.all([query?query.order("created_at",{ascending:false}).order("id").range((page-1)*pageSize,page*pageSize-1):Promise.resolve(null),...allowed.map(status=>db?db.from("affiliate_portal_accounts").select("id",{count:"exact",head:true}).eq("status",status):Promise.resolve(null))]);
 const rows=(acct?.data??[]) as Account[], ids=rows.map(a=>a.id);
 const [progress,networks,tickets]=await Promise.all(db&&ids.length?[db.from("affiliate_portal_progress").select("account_id,step_id,submitted_at,verified_at").in("account_id",ids).limit(pageSize*14),db.from("affiliate_portal_networks").select("account_id,network,public_url,updated_at").in("account_id",ids).limit(pageSize*8),db.from("affiliate_portal_tickets").select("id,account_id,category,summary,state,created_at").in("account_id",ids).neq("state","resolved").order("created_at",{ascending:false}).limit(pageSize*5)]:[Promise.resolve(null),Promise.resolve(null),Promise.resolve(null)]);
 const p=(progress?.data??[]) as Progress[], t=(tickets?.data??[]) as Ticket[],nets=(networks?.data??[]) as Network[];
 const [networkMetrics,salesMetrics]=await Promise.all(db&&ids.length?[db.from("affiliate_portal_network_metrics").select("id,account_id,network,profile_url,period,followers,views,external_interactions,posts,qualified_entries,review_state,updated_at").in("account_id",ids).eq("period",period).limit(pageSize*8),db.from("affiliate_portal_sales_metrics").select("id,account_id,period,currency,plan,initial_sales,renewals,eligible_base_cents,paid_commission_cents,review_state,updated_at").in("account_id",ids).eq("period",period).limit(pageSize*8)]:[Promise.resolve(null),Promise.resolve(null)]);
 const networkRows=(networkMetrics?.data??[]) as AdminNetworkMetric[], salesRows=(salesMetrics?.data??[]) as AdminSalesMetric[];
 const performanceAvailable=!networkMetrics?.error&&!salesMetrics?.error;
 const available=!!db&&!acct?.error&&!progress?.error&&!tickets?.error&&!networks?.error&&counts.every(c=>c&&!c.error);
 const href=(n:number,status=selected)=>"/admin/partnership/implantacao?"+new URLSearchParams({page:String(n),status,month,...(locale?{locale}:{})}).toString();
 const total=acct?.count??0;
 return <div className="space-y-6">
 <header className="space-y-2"><h1 className="font-serif text-3xl text-paper">Implantação de afiliados</h1><p className="text-sm text-paper/70">Área restrita à direção. Cadastre, aprove e libere o kit separadamente. Nenhuma promoção, pagamento, integração de API ou conta Publisher é criada por esta aprovação.</p>
 <div className="flex flex-wrap gap-3"><Link href="/admin/partnership/minha-operacao" className="rounded border border-line/30 px-3 py-2 text-sm">Ver prévia do afiliado</Link><Link href="/afiliado/login" className="rounded border border-line/30 px-3 py-2 text-sm">Login do afiliado</Link></div></header>
 {!available?<div className="admin-panel p-5"><b>Configuração não instalada ou indisponível.</b><p className="text-sm text-paper/70">N/D. Nenhum dado criado. Confira a configuração e o acesso ao schema de forma segura.</p></div>:<>
 <div className="grid gap-3 sm:grid-cols-4">{allowed.map((s,i)=><Link href={href(1,s)} key={s} className="admin-panel p-4"><p className="text-xs text-paper/70">{labels[s]}</p><b className="text-xl">{counts[i]?.count??"N/D"}</b></Link>)}</div>
 <section className="admin-panel p-5 space-y-3"><h2 className="font-serif text-xl">Novo cadastro interno</h2><p className="text-sm text-paper/70">Cria registro pendente, não uma conta Auth nem convite de acesso. O afiliado só solicita login depois da revisão.</p>
 <ActionForm action={registerAffiliate} submit="Cadastrar pendente"><div className="grid gap-3 md:grid-cols-2"><Field name="name" label="Nome"/><Field name="email" label="E-mail" type="email"/><Field name="country" label="País/mercado"/><Field name="locale" label="Idioma (ex.: pt-BR)"/></div></ActionForm></section>
 <section className="space-y-3"><h2 className="font-serif text-xl">Fila de aprovação e acompanhamento</h2>
 <form className="admin-panel grid gap-3 p-4 sm:grid-cols-4" method="get">
 <label className="grid gap-1 text-sm">Estado<select name="status" defaultValue={selected} className="rounded border border-line/30 bg-transparent p-2"><option value="all">Todos</option>{allowed.map(s=><option key={s} value={s}>{labels[s]}</option>)}</select></label>
 <label className="grid gap-1 text-sm">Idioma registrado<input name="locale" defaultValue={locale} placeholder="Ex.: pt-BR" maxLength={24} className="rounded border border-line/30 bg-transparent p-2"/></label>
 <label className="grid gap-1 text-sm">Mês de desempenho<input name="month" type="month" defaultValue={month} className="rounded border border-line/30 bg-transparent p-2"/></label>
 <button className="self-end rounded border border-line/30 p-2" type="submit">Filtrar cadastros</button></form>
 <div className="flex flex-wrap items-center justify-between gap-2 text-sm"><span>{total} cadastros correspondentes · página {page}</span><div className="flex gap-3">{page>1&&<Link href={href(page-1)}>← Anterior</Link>}{page*pageSize<total&&<Link href={href(page+1)}>Próxima →</Link>}</div></div>
 {!rows.length?<p>Nenhum cadastro corresponde a este filtro.</p>:rows.map(a=>{const ap=p.filter(x=>x.account_id===a.id),verified=ap.filter(x=>x.verified_at&&journey.onboarding_steps.some(s=>s.id===x.step_id&&s.required)).length,review=ap.filter(x=>x.submitted_at&&!x.verified_at);
 return <article key={a.id} className="admin-panel space-y-3 p-4"><div className="flex flex-wrap justify-between gap-2"><div><h3 className="font-semibold">{a.name}</h3><p className="text-sm text-paper/70">{a.email} · {a.country} · {a.locale}</p></div><span>{labels[a.status]||"N/D"}</span></div>
 {nets.filter(n=>n.account_id===a.id).length>0&&<div className="space-y-1">{nets.filter(n=>n.account_id===a.id).map(n=><p className="text-xs break-all" key={n.network}>{n.network}: {n.public_url} (declarado, sem validação)</p>)}</div>}
 <details className="rounded border border-line/20 p-3">
 <summary className="cursor-pointer font-semibold">Desempenho · {month} · {networkRows.filter(m=>m.account_id===a.id&&m.review_state==="reported").length+salesRows.filter(m=>m.account_id===a.id&&m.review_state==="reported").length} declarações a revisar</summary>
 {!performanceAvailable?<p>Desempenho indisponível no momento; cadastro e aprovação continuam disponíveis.</p>:<>
 <p className="text-xs text-paper/70">Compare somente a evidência do perfil ou do demonstrativo individual. Verificar uma declaração não autoriza repasse.</p>
 {networkRows.filter(m=>m.account_id===a.id).map(m=><div key={m.id} className="mt-3 rounded border border-line/20 p-3"><b>{networkLabels[m.network]} · {reviewLabels[m.review_state]}</b><p className="text-xs break-all">{m.profile_url}</p><p className="text-sm">Seguidores: {m.followers} · Views: {m.views??"N/D"} · Interações externas: {m.external_interactions??"N/D"} · Posts: {m.posts??"N/D"} · Entradas: {m.qualified_entries??"N/D"}</p>
 {m.review_state==="reported"&&<ActionForm action={reviewPerformanceMetric} submit="Revisar métricas"><input type="hidden" name="id" value={m.id}/><input type="hidden" name="kind" value="network"/><input type="hidden" name="expected_updated_at" value={m.updated_at}/><select name="decision" required className="rounded border border-line/30 bg-transparent p-2"><option value="">Selecione</option><option value="accept">Evidência verificada</option><option value="return">Devolver declaração</option></select><Confirm text="Conferi o painel oficial do perfil e o período exato, sem dados de terceiros."/></ActionForm>}</div>)}
 {salesRows.filter(m=>m.account_id===a.id).map(m=><div key={m.id} className="mt-3 rounded border border-line/20 p-3"><b>Elite · {planLabels[m.plan]} · {m.currency} · {reviewLabels[m.review_state]}</b><p className="text-sm">Novas: {m.initial_sales} · Renovações: {m.renewals} · Base: {m.eligible_base_cents==null?"N/D":money(m.eligible_base_cents,m.currency)} · Comissão recebida: {m.paid_commission_cents==null?"N/D":money(m.paid_commission_cents,m.currency)}</p>
 {m.review_state==="reported"&&<ActionForm action={reviewPerformanceMetric} submit="Revisar vendas"><input type="hidden" name="id" value={m.id}/><input type="hidden" name="kind" value="sales"/><input type="hidden" name="expected_updated_at" value={m.updated_at}/><select name="decision" required className="rounded border border-line/30 bg-transparent p-2"><option value="">Selecione</option><option value="accept">Demonstrativo verificado</option><option value="return">Devolver declaração</option></select><Confirm text="Conferi atribuição, período, moeda e valores registrados. Verificação não efetua pagamento."/></ActionForm>}</div>)}
 {!networkRows.some(m=>m.account_id===a.id)&&!salesRows.some(m=>m.account_id===a.id)&&<p className="text-sm text-paper/70">N/D · Nenhum relatório registrado neste mês.</p>}
 </>}
 </details>
 <p className="text-sm text-paper/70">Identidade Auth: {a.auth_user_id?"Vinculada":"Ainda não vinculada"} · Kit: {a.kit_released?"Liberado":"Retido"} · Etapas obrigatórias verificadas: {verified}/{journey.onboarding_steps.filter(s=>s.required).length}.</p>
 {a.status!=="rejected"&&<ActionForm action={changeAffiliateStatus} submit="Aplicar decisão"><input type="hidden" name="id" value={a.id}/><input type="hidden" name="expected_status" value={a.status}/>
 <label className="grid gap-1 text-sm">Ação<select name="action" required className="rounded border border-line/30 bg-transparent p-2 text-paper"><option value="">Selecione</option>{a.status==="pending"?<><option value="approve">Aprovar acesso</option><option value="reject">Rejeitar cadastro</option></>:a.status==="suspended"?<option value="approve">Reativar acesso</option>:<><option value="suspend">Suspender acesso e revogar materiais</option><option value={a.kit_released?"revoke_kit":"release_kit"}>{a.kit_released?"Revogar kit":"Liberar kit de implantação v1"}</option></>}</select></label>
 <Confirm text="Conferi a identidade e as condições da decisão. Acesso não equivale a contrato, cargo ou comissão."/>
 </ActionForm>}
 {a.status==="approved"&&review.length>0&&<div className="space-y-3 border-t border-line/20 pt-3"><h4>Etapas aguardando revisão</h4>{review.map(r=><div key={r.step_id} className="rounded border border-line/20 p-3"><p className="font-semibold">{journey.onboarding_steps.find(s=>s.id===r.step_id)?.label??r.step_id}</p><p className="text-xs text-paper/70">{journey.onboarding_steps.find(s=>s.id===r.step_id)?.done_when}</p>
 <ActionForm action={reviewAffiliateStep} submit="Registrar revisão"><input type="hidden" name="id" value={a.id}/><input name="step_id" type="hidden" value={r.step_id}/><input name="expected_submitted_at" type="hidden" value={r.submitted_at??""}/><select name="decision" required className="rounded border border-line/30 bg-transparent p-2"><option value="">Decisão</option><option value="accept">Evidência validada</option><option value="return">Devolver para ajuste</option></select><Confirm text="Conferi a evidência oficial fora do painel; não presumi conclusão."/></ActionForm></div>)}</div>}
 </article>})}</section>
 <section className="admin-panel p-5 space-y-4"><h2 className="font-serif text-xl">Chamados internos</h2><p className="text-xs text-paper/70">Chamados não resolvidos dos afiliados da página atual. Não solicite segredos nem dados de clientes.</p>{!t.length?<p>Sem chamados registrados.</p>:t.map(x=><article className="rounded border border-line/20 p-3" key={x.id}><h3>{rows.find(a=>a.id===x.account_id)?.name??"Cadastro fora da página"} · {x.category} · {x.state}</h3><p className="whitespace-pre-wrap break-words text-sm">{x.summary}</p>
 {x.state!=="resolved"&&<ActionForm action={reviewAffiliateTicket} submit="Atualizar chamado"><input type="hidden" name="id" value={x.id}/><input type="hidden" name="expected_state" value={x.state}/><select name="state" required className="rounded border border-line/30 bg-transparent p-2"><option value="">Selecione</option><option value="triage">Triagem</option><option value="waiting_affiliate">Aguardando afiliado</option><option value="resolved">Resolvido</option></select></ActionForm>}</article>)}</section>
 </>}
 <section className="admin-panel p-5"><h2 className="font-serif text-xl">Regras comerciais em revisão</h2><a className="underline" href="/admin/partnership/implantacao/anexo">Baixar anexo comercial interno (revisão)</a><p className="text-sm">O anexo interno contém as condições em revisão. Nenhuma regra de cálculo automático ou repasse habilitada.</p></section>
 </div>;
}
