import {requireAdminPage} from "../../../../../src/publisher/admin/requireAdminPage";
import {AffiliateWorkspaceView} from "../../../../../src/partners/onboarding/Workspace";
import {getPrivatePortalConfig} from "../../../../../src/partners/onboarding/privateMaterials";
export const dynamic="force-dynamic";
export default async function Page(){
 await requireAdminPage();
 return <AffiliateWorkspaceView workspace={null} tickets={null} config={await getPrivatePortalConfig()} preview/>;
}
