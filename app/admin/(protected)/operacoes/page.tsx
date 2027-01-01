import {opsCommand,opsImport,opsReconcile} from "../../../../src/publisher/operations/actions";
import {cookies} from "next/headers";
import {redirect} from "next/navigation";
import {getPublisherPageSession} from "../../../../src/publisher/supabase/server";
import {ADMIN_PREVIEW_COOKIE,effectiveAdminFunction} from "../../../../src/publisher/admin/access";
import {loadOperations} from "../../../../src/publisher/operations/data";
import {OpsPanel} from "../../../../src/publisher/operations/OpsPanel";
export const dynamic="force-dynamic";
export const revalidate=0;
export default async function OperationsPage({searchParams={}}:{searchParams?:Record<string,string|string[]|undefined>}){
 const {user,profile}=await getPublisherPageSession();
 if(!user)redirect("/admin/login?returnTo=/admin/operacoes");
 if(profile?.role!=="admin"||effectiveAdminFunction(profile.role,cookies().get(ADMIN_PREVIEW_COOKIE)?.value)!=="equipe")redirect("/admin/acesso-bloqueado");
 return <OpsPanel handlers={{command:opsCommand,importWork:opsImport,reconcile:opsReconcile}} snapshot={await loadOperations(searchParams)} query={searchParams}/>;
}
