"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createPublisherServerClient, getPublisherSession } from "../../publisher/supabase/server";
import { createPublisherServiceClient } from "../../publisher/supabase/service";
import { getPrivatePortalConfig, MATERIAL_BUCKET } from "./privateMaterials";
import {decimalCents,networkLabels,planLabels} from "./performance";
import { SITE_URL } from "../../config/site";

export type PortalResult = { ok: true; message: string } | { ok: false; error: string };
const field = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const validEmail = (s: string) => s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const validUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
const step = (s: string) => /^s(0[1-9]|1[0-4])$/.test(s);
const generic = "Se o cadastro estiver aprovado, você receberá o link de acesso. Verifique seu e-mail ou fale com a equipe.";
const failure = (error: string): PortalResult => ({ ok: false, error });
const success = (message: string): PortalResult => ({ ok: true, message });

async function direction() {
  const { user, profile } = await getPublisherSession();
  if (!user || !profile || profile.role !== "admin" || profile.id !== user.id) return null;
  const db = createPublisherServiceClient();
  return db ? { db, actor: user.id } : null;
}

/** No anonymous registration. Only an already-approved allowlist address can get OTP. */
export async function requestAffiliateLogin(_prev: PortalResult | null, form: FormData): Promise<PortalResult> {
  const email = field(form,"email").toLowerCase();
  if (!validEmail(email)) return failure("Informe um e-mail válido.");
  const db = createPublisherServiceClient(), client = createPublisherServerClient();
  if (db && client) {
    const { data, error } = await db.from("affiliate_portal_accounts").select("status").eq("email",email).eq("status","approved").maybeSingle();
    // Neither database errors nor account existence are revealed to an unauthenticated caller.
    if (!error && data?.status === "approved") {
      await client.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: SITE_URL + "/afiliado/auth/callback" } });
    }
  }
  return success(generic);
}
export async function affiliateSignOut() {
  const client = createPublisherServerClient();
  if (client) await client.auth.signOut({scope:"local"});
  redirect("/afiliado/login");
}
export async function submitAffiliateStep(form: FormData): Promise<PortalResult> {
  const id=field(form,"step_id"),client=createPublisherServerClient();
  if (!client || !step(id)) return failure("Etapa inválida.");
  const { data: { user } }=await client.auth.getUser();
  if(!user?.email_confirmed_at) return failure("Acesso não autorizado.");
  const { data,error }=await client.rpc("affiliate_portal_submit_step",{p_step:id});
  if(error||data!==true) return failure("Etapa não disponível, já enviada ou pré-requisitos pendentes.");
  revalidatePath("/afiliado");
  return success("Enviada para revisão da equipe; ainda não validada.");
}
export async function registerAffiliate(form: FormData): Promise<PortalResult> {
  const gate=await direction();if(!gate)return failure("Acesso não autorizado.");
  const email=field(form,"email").toLowerCase(),name=field(form,"name"),country=field(form,"country"),locale=field(form,"locale");
  if(!validEmail(email)||name.length<2||name.length>120||country.length<2||country.length>80||!/^[a-z]{2,3}(-[a-zA-Z0-9]{2,8}){0,2}$/.test(locale))return failure("Confira os dados do cadastro.");
  const {data,error}=await gate.db.rpc("affiliate_portal_register",{p_actor:gate.actor,p_email:email,p_name:name,p_country:country,p_locale:locale});
  if(error||!data)return failure("Não foi possível cadastrar. Confira duplicidade, identidade e schema em revisão.");
  revalidatePath("/admin/partnership/implantacao");
  return success("Cadastro pendente criado. Nenhum acesso ou convite foi concedido.");
}
export async function changeAffiliateStatus(form: FormData): Promise<PortalResult> {
  const gate=await direction();if(!gate)return failure("Acesso não autorizado.");
  const id=field(form,"id"),expected=field(form,"expected_status"),action=field(form,"action");
  if(!validUuid(id)||!["pending","approved","suspended","rejected"].includes(expected)||!["approve","reject","suspend","release_kit","revoke_kit"].includes(action)||field(form,"review_confirm")!=="yes")return failure("Revise e confirme a ação.");
  if(action==="release_kit"){
    const [config,files]=await Promise.all([getPrivatePortalConfig(),gate.db.storage.from(MATERIAL_BUCKET).list("release/v1",{limit:100})]);
    if(!config||files.error||!["implantacao.pdf","jornada.pdf","n8n-homologacao.zip","portal-config.json"].every(n=>files.data?.some(f=>f.name===n)))return failure("Kit privado incompleto. Provisione os quatro materiais antes da liberação.");
  }
  const {data,error}=await gate.db.rpc("affiliate_portal_transition",{p_actor:gate.actor,p_id:id,p_expected:expected,p_action:action});
  if(error||data!==true)return failure("Não foi aplicado. Releia o estado ou confirme o schema.");
  revalidatePath("/admin/partnership/implantacao");
  return success("Estado atualizado e registrado. Não foi enviado e-mail automaticamente.");
}
export async function reviewAffiliateStep(form: FormData): Promise<PortalResult> {
  const gate=await direction();if(!gate)return failure("Acesso não autorizado.");
  const id=field(form,"id"),sid=field(form,"step_id"),decision=field(form,"decision"),expected=field(form,"expected_submitted_at");
  if(!validUuid(id)||!step(sid)||!Number.isFinite(Date.parse(expected))||!["accept","return"].includes(decision)||field(form,"review_confirm")!=="yes")return failure("Revise a evidência e confirme a ação.");
  const {data,error}=await gate.db.rpc("affiliate_portal_review_step_version",{p_actor:gate.actor,p_id:id,p_step:sid,p_expected_submitted_at:expected,p_accept:decision==="accept"});
  if(error||data!==true)return failure("Não foi aplicado. Confira a evidência, dependências e estado.");
  revalidatePath("/admin/partnership/implantacao");
  return success("Revisão registrada. Não concede cargo, comissão ou acesso a outro sistema.");
}
export async function openAffiliateTicket(form: FormData): Promise<PortalResult> {
  const client=createPublisherServerClient(),category=field(form,"category"),summary=field(form,"summary");
  if(!client||!["cadastro","conteudo","integracao","recibo","comercial","seguranca","outro"].includes(category)||summary.length<10||summary.length>400||field(form,"no_secrets")!=="yes") return failure("Confira o resumo e confirme que não contém dados privados ou segredos.");
  const {data:{user}}=await client.auth.getUser();if(!user?.email_confirmed_at)return failure("Acesso não autorizado.");
  const {data,error}=await client.rpc("affiliate_portal_ticket",{p_category:category,p_summary:summary});
  if(error||data!==true)return failure("Chamado não criado. Confira o acesso e se já existem cinco chamados abertos.");
  revalidatePath("/afiliado");return success("Chamado registrado para triagem interna.");
}
export async function reviewAffiliateTicket(form: FormData): Promise<PortalResult> {
  const gate=await direction();if(!gate)return failure("Acesso não autorizado.");
  const id=field(form,"id"),expected=field(form,"expected_state"),state=field(form,"state");
  if(!validUuid(id)||!["open","triage","waiting_affiliate"].includes(expected)||!["triage","waiting_affiliate","resolved"].includes(state))return failure("Estado inválido.");
  const {data,error}=await gate.db.rpc("affiliate_portal_review_ticket",{p_actor:gate.actor,p_id:id,p_expected:expected,p_state:state});
  if(error||data!==true)return failure("Estado não alterado. Atualize a lista.");
  revalidatePath("/admin/partnership/implantacao");return success("Chamado atualizado.");
}
export async function saveAffiliateNetwork(form:FormData):Promise<PortalResult>{
 const client=createPublisherServerClient(),network=field(form,"network"),url=field(form,"public_url");
 if(!client||!["facebook","x","instagram","threads","youtube","binance","whatsapp_formiga","whatsapp_lobo"].includes(network)||url.length>240)return failure("Confira a rede e o link público.");
 try{const p=new URL(url);if(p.protocol!=="https:"||p.username||p.password||p.search||p.hash||p.port)return failure("Use somente a URL pública do perfil sem parâmetros, tokens ou senha.");}catch{return failure("URL inválida.");}
 const {data:{user}}=await client.auth.getUser();if(!user?.email_confirmed_at)return failure("Acesso não autorizado.");
 const {data,error}=await client.rpc("affiliate_portal_save_network",{p_network:network,p_url:url});
 if(error||data!==true)return failure("Link não aceito. Use a URL oficial do perfil público ou canal, sem parâmetros.");
 revalidatePath("/afiliado");return success("Perfil declarado. Ainda não validado pela equipe.");
}


function whole(form:FormData,key:string,max:number,optional=false):number|null{
 const raw=field(form,key);
 if(!raw&&optional)return null;
 if(!/^\d+$/.test(raw))throw new Error("Número inválido");
 const n=Number(raw);if(!Number.isSafeInteger(n)||n>max)throw new Error("Número inválido");return n;
}
function period(form:FormData){const v=field(form,"period");if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(v))throw new Error("Mês inválido");return v+"-01";}
export async function reportNetworkPerformance(form:FormData):Promise<PortalResult>{
 const c=createPublisherServerClient();if(!c)return failure("Acesso indisponível.");
 const {data:{user},error}=await c.auth.getUser();if(error||!user?.email_confirmed_at)return failure("Acesso não autorizado.");
 try{
 const network=field(form,"network");if(!Object.prototype.hasOwnProperty.call(networkLabels,network))return failure("Rede inválida.");
 const r=await c.rpc("affiliate_portal_report_network",{p_network:network,p_period:period(form),p_followers:whole(form,"followers",1000000000),p_views:whole(form,"views",1000000000,true),p_external_interactions:whole(form,"external_interactions",1000000000,true),p_posts:whole(form,"posts",1000000,true),p_qualified_entries:whole(form,"qualified_entries",1000000000,true)});
 if(r.error||r.data!==true)return failure("Não salvo. Confira a rede registrada, o período e as quantidades.");
 revalidatePath("/afiliado");revalidatePath("/admin/partnership/implantacao");return success("Dados declarados. Verificação interna pendente ou mantida se não houve mudança.");
 }catch{return failure("Informe números inteiros válidos e o período.");}
}
export async function reportSalesPerformance(form:FormData):Promise<PortalResult>{
 const c=createPublisherServerClient();if(!c)return failure("Acesso indisponível.");
 const {data:{user},error}=await c.auth.getUser();if(error||!user?.email_confirmed_at)return failure("Acesso não autorizado.");
 try{
 const plan=field(form,"plan"),currency=field(form,"currency");
 if(!Object.prototype.hasOwnProperty.call(planLabels,plan)||!["USD","BRL"].includes(currency))return failure("Plano ou moeda inválidos.");
 const r=await c.rpc("affiliate_portal_report_sales",{p_plan:plan,p_currency:currency,p_period:period(form),p_initial:whole(form,"initial",1000000),p_renewals:whole(form,"renewals",1000000),p_eligible_base_cents:decimalCents(field(form,"base")),p_paid_commission_cents:decimalCents(field(form,"paid"))});
 if(r.error||r.data!==true)return failure("Não salvo. Confira período, plano e valores.");
 revalidatePath("/afiliado");revalidatePath("/admin/partnership/implantacao");return success("Dados declarados; isso não gera repasse. A equipe pode verificar a evidência.");
 }catch{return failure("Informe quantidades inteiras e valores monetários válidos.");}
}
export async function reviewPerformanceMetric(form:FormData):Promise<PortalResult>{
 const gate=await direction();if(!gate)return failure("Acesso não autorizado.");
 const kind=field(form,"kind"),id=field(form,"id"),stamp=field(form,"expected_updated_at"),decision=field(form,"decision");
 if(!["network","sales"].includes(kind)||!validUuid(id)||!stamp||!Number.isFinite(Date.parse(stamp))||!["accept","return"].includes(decision)||field(form,"review_confirm")!=="yes")return failure("Revise a evidência e confirme.");
 const r=await gate.db.rpc("affiliate_portal_review_metric",{p_actor:gate.actor,p_kind:kind,p_id:id,p_expected_updated_at:stamp,p_accept:decision==="accept"});
 if(r.error||r.data!==true)return failure("O registro mudou ou está indisponível. Recarregue e revise a versão atual.");
 revalidatePath("/afiliado");revalidatePath("/admin/partnership/implantacao");return success("Revisão registrada; nenhum pagamento efetuado.");
}
