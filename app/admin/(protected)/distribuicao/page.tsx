import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDashboardCounts,getPublisherPageSession } from "../../../../src/publisher/supabase/server";
import { ADMIN_PREVIEW_COOKIE,effectiveAdminFunction } from "../../../../src/publisher/admin/access";
import { getSocialEvidence,socialProfiles } from "../../../../src/analytics/admin/social/registry";
import { dateRange,distributionFilters,distributionPage } from "../../../../src/analytics/admin/distribution/model";
import { loadDistributionData } from "../../../../src/analytics/admin/distribution/data";
import { DistributionPanel } from "../../../../src/analytics/admin/distribution/DistributionPanel";
import { VideoChecklist } from "../../../../src/publisher/editorial/VideoChecklist";
import { DistributionImport } from "../../../../src/analytics/admin/distribution/DistributionImport";

export const dynamic="force-dynamic";
export const revalidate=0;
export default async function AdminDistributionPage({searchParams}:{searchParams?:Record<string,string|string[]|undefined>}){
  // Own guard in addition to protected layout; contributor/preview/socio cannot enter directly.
  const {user,profile,supabase}=await getPublisherPageSession();
  if(!user)redirect("/admin/login?returnTo=/admin/distribuicao");
  if(profile?.role!=="admin"||effectiveAdminFunction(profile.role,cookies().get(ADMIN_PREVIEW_COOKIE)?.value)!=="equipe")redirect("/admin/acesso-bloqueado");
  const period=typeof searchParams?.period==="string"?searchParams.period:"30";
  const range=dateRange(period);
  const [distribution,articleCounts]=await Promise.all([loadDistributionData(range.from,range.to,distributionFilters(searchParams??{}),distributionPage(searchParams??{})),getDashboardCounts()]);
  const inventory=socialProfiles.map(p=>({
    id:p.id,label:p.label,network:p.platform,locale:p.languages.join("/"),publication:getSocialEvidence(p.id).publication?.day??null
  }));
  const checklistPage=Math.max(1,Math.min(10000,Number(searchParams?.videoPage)||1));
  const checklist=await supabase?.rpc("vi_video_checklist",{p_page:checklistPage});
  return <div className="mx-auto w-full min-w-0 max-w-[100rem] space-y-6">
    <DistributionPanel data={distribution} articleCounts={articleCounts} inventory={inventory} range={range} query={searchParams??{}}/>
    <DistributionImport enabled={distribution.importEnabled}/>
    <VideoChecklist items={checklist?.error?null:checklist?.data?.items??null} admin summary={checklist?.data?.summary} importEnabled={distribution.importEnabled}/>
    <nav className="flex gap-4">{checklistPage>1?<a href={`?videoPage=${checklistPage-1}`}>Anterior checklist</a>:null}<a href={`?videoPage=${checklistPage+1}`}>Próxima checklist</a></nav>
  </div>;
}
