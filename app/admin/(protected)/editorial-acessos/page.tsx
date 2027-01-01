import {cookies} from "next/headers";
import {redirect} from "next/navigation";
import {getPublisherPageSession} from "../../../../src/publisher/supabase/server";
import {ADMIN_PREVIEW_COOKIE,effectiveAdminFunction} from "../../../../src/publisher/admin/access";
import {canManageEditorial} from "../../../../src/publisher/editorial/policy";
import {AgentGrantForm,AgentInviteForm} from "../../../../src/publisher/editorial/Forms";
import {EditorialAccessOverview} from "../../../../src/publisher/editorial/AccessOverview";
import {parseAccessDirectory,parseAccessModules} from "../../../../src/publisher/editorial/accessOverview";
import {loadOperations} from "../../../../src/publisher/operations/data";
export const dynamic="force-dynamic";
export const revalidate=0;
export default async function EditorialAccessAdmin(){
 const {supabase,user,profile}=await getPublisherPageSession();
 if(!user)redirect("/admin/login?returnTo=/admin/editorial-acessos");
 if(!profile||!canManageEditorial(profile.role,effectiveAdminFunction(profile.role,cookies().get(ADMIN_PREVIEW_COOKIE)?.value)))redirect("/admin/acesso-bloqueado");
 const applicationEnabled=process.env.VI_EDITORIAL_ACCESS_ENABLED==="1";
 if(!supabase)return <p>Banco editorial indisponível. Nenhuma configuração pode ser alterada.</p>;
 // The existing RPC is direction-only and read-only even while the editorial
 // gate is OFF. Keep that gate on the mutations, not on this inventory.
 const {data,error}=await supabase.rpc("vi_editorial_directory");
 const directory=error?null:parseAccessDirectory(data);
 if(!directory)return <p>Inventário editorial indisponível. Nenhuma configuração pode ser alterada. Consulte novamente antes de cadastrar ou revogar.</p>;
 const ops=await loadOperations({opsTab:"settings"});
 const modules=ops?.admin?parseAccessModules(ops.grants):null;
 return <main className="mx-auto max-w-4xl space-y-4 text-paper">
  <div><h1 className="text-3xl font-bold">Acessos editoriais de IA</h1><a className="text-sm underline" href="/admin/operacoes?opsTab=settings">Permissões por módulo na Central</a></div>
  <EditorialAccessOverview directory={directory} modules={modules} applicationEnabled={applicationEnabled}/>
  {!applicationEnabled?<p className="admin-panel p-4 text-sm">Somente leitura. Convites, aprovações e edições estão desativados na configuração da aplicação.</p>:<>
   <section className="admin-panel p-4 space-y-3"><h2 className="font-semibold">Convidar identidade nova, sem acesso</h2><AgentInviteForm/></section>
   <section className="admin-panel p-4 space-y-3"><h2 className="font-semibold">Aprovar identidade e escopos exatos</h2><p className="text-sm">Use apenas conta e idioma verificados no inventário oficial, sem acesso genérico. A configuração não valida por si só a titularidade da conta.</p><AgentGrantForm/></section>
   {directory.agents.map(a=><details className="admin-panel p-4 space-y-3" key={a.user_id}><summary className="cursor-pointer font-semibold">Editar aprovação de {a.label}</summary><AgentGrantForm agent={a}/></details>)}
  </>}
 </main>;
}
