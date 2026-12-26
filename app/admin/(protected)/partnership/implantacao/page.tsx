import Link from "next/link";
import { requireAdminPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";
import { ActionForm,Field } from "../../../../../src/partnership/ui";
import { registerAffiliate,changeAffiliateStatus,reviewAffiliateStep,reviewAffiliateTicket } from "../../../../../src/partners/onboarding/actions";
import journey from "../../../../../src/partners/onboarding/journey.json";
export const dynamic="force-dynamic";
type Account={id:string;name:string;email:string;country:string;locale:string;status:string;kit_released:boolean;auth_user_id:string|null};
type Progress={account_id:string;step_id:string;submitted_at:string|null;verified_at:string|null};
type Network={account_id:string;network:string;public_url:string;updated_at:string};
type Ticket={id:string;account_id:string;category:string;summary:string;state:string;created_at:string};
const labels:Record<string,string>={pending:"Pendente",approved:"Aprovado",suspended:"Suspenso",rejected:"Rejeitado"};
function Confirm({text}:{text:string}){return <label className="flex items-start gap-2 text-sm text-paper/80"><input name="review_confirm" value="yes" type="checkbox" required/>{text}</label>}
export default async function Page(){
 await requireAdminPage();
 const db=createPublisherServiceClient();
 const acct=db?await db.from("affiliate_portal_accounts").select("id,name,email,country,locale,status,kit_released,auth_user_id").order("created_at",{ascending:false}).limit(100):null;
 const progress=db?await db.from("affiliate_portal_progress").select("account_id,step_id,submitted_at,verified_at").limit(1400):null;
 const networks=db?await db.from("affiliate_portal_networks").select("account_id,network,public_url,updated_at").limit(800):null;
 const tickets=db?await db.from("affiliate_portal_tickets").select("id,account_id,category,summary,state,created_at").order("created_at",{ascending:false}).limit(100):null;
 const rows=(acct?.data??[]) as Account[], p=(progress?.data??[]) as Progress[], t=(tickets?.data??[]) as Ticket[];
 const nets=(networks?.data??[]) as Network[];
 const available=!!db&&!acct?.error&&!progress?.error&&!tickets?.error&&!networks?.error;
 return <div className="space-y-6">
 <header className="space-y-2"><h1 className="font-serif text-3xl text-paper">Implantação de afiliados</h1><p className="text-sm text-paper/70">Área restrita à direção. Cadastre, aprove e libere o kit separadamente. Nenhuma promoção, pagamento, integração de API ou conta Publisher é criada por esta aprovação.</p>
 <div className="flex flex-wrap gap-3"><Link href="/admin/partnership/minha-operacao" className="rounded border border-line/30 px-3 py-2 text-sm">Ver prévia do afiliado</Link><Link href="/afiliado/login" className="rounded border border-line/30 px-3 py-2 text-sm">Login do afiliado</Link></div></header>
 {!available?<div className="admin-panel p-5"><b>Configuração não instalada ou indisponível.</b><p className="text-sm text-paper/70">N/D. Nenhum dado criado. Aplique a migração primeiro em homologação e execute os testes de isolamento; não instale em produção durante esta revisão.</p></div>:<>
 <div className="grid gap-3 sm:grid-cols-3">{["pending","approved","suspended"].map(s=><div key={s} className="admin-panel p-4"><p className="text-xs text-paper/70">{labels[s]} (até 100 cadastros recentes)</p><b className="text-xl">{rows.filter(x=>x.status===s).length}</b></div>)}</div>
 <section className="admin-panel p-5 space-y-3"><h2 className="font-serif text-xl">Novo cadastro interno</h2><p className="text-sm text-paper/70">Cria registro pendente, não uma conta Auth nem convite de acesso. O afiliado só solicita login depois da revisão.</p>
 <ActionForm action={registerAffiliate} submit="Cadastrar pendente"><div className="grid gap-3 md:grid-cols-2"><Field name="name" label="Nome"/><Field name="email" label="E-mail" type="email"/><Field name="country" label="País/mercado"/><Field name="locale" label="Idioma (ex.: pt-BR)"/></div></ActionForm></section>
 <section className="space-y-3"><h2 className="font-serif text-xl">Fila de aprovação e acompanhamento</h2>
 {!rows.length?<p>Nenhum cadastro persistido.</p>:rows.map(a=>{const ap=p.filter(x=>x.account_id===a.id),verified=ap.filter(x=>x.verified_at).length,review=ap.filter(x=>x.submitted_at&&!x.verified_at);
 return <article key={a.id} className="admin-panel space-y-3 p-4"><div className="flex flex-wrap justify-between gap-2"><div><h3 className="font-semibold">{a.name}</h3><p className="text-sm text-paper/70">{a.email} · {a.country} · {a.locale}</p></div><span>{labels[a.status]||"N/D"}</span></div>
 {nets.filter(n=>n.account_id===a.id).length>0&&<div className="space-y-1">{nets.filter(n=>n.account_id===a.id).map(n=><p className="text-xs break-all" key={n.network}>{n.network}: {n.public_url} (declarado, sem validação)</p>)}</div>}
 <p className="text-sm text-paper/70">Identidade Auth: {a.auth_user_id?"Vinculada":"Ainda não vinculada"} · Kit: {a.kit_released?"Liberado":"Retido"} · Etapas verificadas: {verified}/{journey.onboarding_steps.length}.</p>
 {a.status!=="rejected"&&<ActionForm action={changeAffiliateStatus} submit="Aplicar decisão"><input type="hidden" name="id" value={a.id}/><input type="hidden" name="expected_status" value={a.status}/>
 <label className="grid gap-1 text-sm">Ação<select name="action" required className="rounded border border-line/30 bg-transparent p-2 text-paper"><option value="">Selecione</option>{a.status==="pending"?<><option value="approve">Aprovar acesso</option><option value="reject">Rejeitar cadastro</option></>:a.status==="suspended"?<option value="approve">Reativar acesso</option>:<><option value="suspend">Suspender acesso e revogar materiais</option><option value={a.kit_released?"revoke_kit":"release_kit"}>{a.kit_released?"Revogar kit":"Liberar kit de implantação v1"}</option></>}</select></label>
 <Confirm text="Conferi a identidade e as condições da decisão. Acesso não equivale a contrato, cargo ou comissão."/>
 </ActionForm>}
 {a.status==="approved"&&review.length>0&&<div className="space-y-3 border-t border-line/20 pt-3"><h4>Etapas aguardando revisão</h4>{review.map(r=><div key={r.step_id} className="rounded border border-line/20 p-3"><p className="font-semibold">{journey.onboarding_steps.find(s=>s.id===r.step_id)?.label??r.step_id}</p><p className="text-xs text-paper/70">{journey.onboarding_steps.find(s=>s.id===r.step_id)?.done_when}</p>
 <ActionForm action={reviewAffiliateStep} submit="Registrar revisão"><input type="hidden" name="id" value={a.id}/><input name="step_id" type="hidden" value={r.step_id}/><select name="decision" required className="rounded border border-line/30 bg-transparent p-2"><option value="">Decisão</option><option value="accept">Evidência validada</option><option value="return">Devolver para ajuste</option></select><Confirm text="Conferi a evidência oficial fora do painel; não presumi conclusão."/></ActionForm></div>)}</div>}
 </article>})}</section>
 <section className="admin-panel p-5 space-y-4"><h2 className="font-serif text-xl">Chamados internos</h2><p className="text-xs text-paper/70">Tratamento de acesso, integração, publicação e comercial. Não solicite segredos nem dados de clientes.</p>{!t.length?<p>Sem chamados registrados.</p>:t.map(x=><article className="rounded border border-line/20 p-3" key={x.id}><h3>{rows.find(a=>a.id===x.account_id)?.name??"Cadastro fora da página"} · {x.category} · {x.state}</h3><p className="whitespace-pre-wrap break-words text-sm">{x.summary}</p>
 {x.state!=="resolved"&&<ActionForm action={reviewAffiliateTicket} submit="Atualizar chamado"><input type="hidden" name="id" value={x.id}/><input type="hidden" name="expected_state" value={x.state}/><select name="state" required className="rounded border border-line/30 bg-transparent p-2"><option value="">Selecione</option><option value="triage">Triagem</option><option value="waiting_affiliate">Aguardando afiliado</option><option value="resolved">Resolvido</option></select></ActionForm>}</article>)}</section>
 </>}
 <section className="admin-panel p-5"><h2 className="font-serif text-xl">Regras comerciais em revisão</h2><a className="underline" href="/admin/partnership/implantacao/anexo">Baixar anexo comercial interno (revisão)</a><p className="text-sm">O anexo interno contém as condições em revisão. Nenhuma regra de cálculo automático ou repasse habilitada.</p></section>
 </div>;
}
