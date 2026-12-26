import {redirect} from "next/navigation";
import {requirePartnershipRestrictedPage} from "../../../../../../src/publisher/admin/requireAdminPage";
export default async function Page(){
 await requirePartnershipRestrictedPage();
 redirect("/admin/partnership/lastlink/relatorio");
}
