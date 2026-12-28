import {cookies} from "next/headers";
import {redirect} from "next/navigation";
import {getPublisherPageSession} from "../../../../src/publisher/supabase/server";
import {ADMIN_PREVIEW_COOKIE,effectiveAdminFunction} from "../../../../src/publisher/admin/access";
import {canManageEditorial} from "../../../../src/publisher/editorial/policy";
import {AgentGrantForm,AgentInviteForm} from "../../../../src/publisher/editorial/Forms";
export const dynamic="force-dynamic";
export const revalidate=0;
export default async function EditorialAccessAdmin(){
 const {supabase,user,profile}=await getPublisherPageSession();
 if(!user)redirect("/admin/login?returnTo=/admin/editorial-acessos");
 if(!profile||!canManageEditorial(profile.role,effectiveAdminFunction(profile.role,cookies().get(ADMIN_PREVIEW_COOKIE)?.value)))redirect("/admin/acesso-bloqueado");
 if(!supabase||process.env.VI_EDITORIAL_ACCESS_ENABLED!=="1") return <p>Central editorial desligada em configuração. Nenhum acesso concedido.</p>;
 const {data,error}=await supabase.rpc("vi_editorial_directory");
 if(error||!data)return <p>Banco editorial indisponível. Nenhuma configuração pode ser alterada.</p>;
 return <main className="mx-auto max-w-4xl space-y-6 text-paper"><h1 className="text-3xl font-bold">Acessos editoriais de IA</h1>
 <p>Gate do banco: {data.enabled?"ligado":"desligado"}. Identidades separadas, sem perfil Publisher. Revogue desmarcando a aprovação.</p>
 <section className="admin-panel p-4"><h2>1. Convidar identidade nova, sem acesso</h2><AgentInviteForm/></section>
 <section className="admin-panel p-4"><h2>2. Aprovar identidade e escopos exatos</h2><p>Use apenas conta e idioma verificados no inventário oficial. Sem acesso genérico.</p><AgentGrantForm/></section>
 {Array.isArray(data.agents)?data.agents.map((a:Parameters<typeof AgentGrantForm>[0]["agent"])=>a?<section className="admin-panel p-4" key={a.user_id}><h2>{a.label}</h2><AgentGrantForm agent={a}/></section>:null):null}
 <section className="admin-panel p-4"><h2>Últimas 100 alterações registradas</h2>{Array.isArray(data.audit)?data.audit.map((row:{action:string;actor_id:string;target_key:string;recorded_at:string},idx:number)=><p key={idx} className="break-all text-xs">{row.recorded_at} · {row.action} · operador {row.actor_id} · {row.target_key}</p>):null}</section>
 </main>;
}
