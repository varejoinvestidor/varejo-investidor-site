import {redirect} from "next/navigation";
import {createPublisherServerClient} from "../../src/publisher/supabase/server";
import {loadAffiliateWorkspace,loadMyTickets,loadMyNetworks} from "../../src/partners/onboarding/server";
import {AffiliateWorkspaceView} from "../../src/partners/onboarding/Workspace";
import {loadPerformance} from "../../src/partners/onboarding/performanceServer";
import {getPrivatePortalConfig} from "../../src/partners/onboarding/privateMaterials";
import {affiliateSignOut} from "../../src/partners/onboarding/actions";
export const dynamic="force-dynamic";
export default async function Page(){
 const client=createPublisherServerClient();
 if(!client) return <main className="mx-auto max-w-lg p-8"><h1>Área do afiliado</h1><p>Configuração pendente. Acesso ainda não disponível.</p></main>;
 const {data:{user}}=await client.auth.getUser();
 if(!user)redirect("/afiliado/login");
 const workspace=await loadAffiliateWorkspace(true);
 if(!workspace)return <main className="mx-auto max-w-lg p-8"><h1>Área do afiliado</h1><p>Não há um cadastro ativo associado à identidade verificada. Fale com a equipe Partners.</p><form action={affiliateSignOut}><button type="submit">Sair</button></form></main>;
 const [tickets,networks,config,performance]=await Promise.all([loadMyTickets(),loadMyNetworks(),workspace.kit_released?getPrivatePortalConfig(workspace.locale):Promise.resolve(null),loadPerformance()]);
 return <AffiliateWorkspaceView workspace={workspace} tickets={tickets} networks={networks} config={config} performance={performance}/>;
}
