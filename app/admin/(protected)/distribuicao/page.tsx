import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDashboardCounts,getPublisherPageSession } from "../../../../src/publisher/supabase/server";
import { ADMIN_PREVIEW_COOKIE,effectiveAdminFunction } from "../../../../src/publisher/admin/access";
import { getSocialEvidence,socialProfiles } from "../../../../src/analytics/admin/social/registry";
import { dateRange,distributionFilters,distributionPage } from "../../../../src/analytics/admin/distribution/model";
import { loadDistributionData } from "../../../../src/analytics/admin/distribution/data";
import { DistributionPanel } from "../../../../src/analytics/admin/distribution/DistributionPanel";
import { VideoChecklist } from "../../../../src/publisher/editorial/VideoChecklist";
import { loadCompleteVideoChecklist,type ChecklistPage } from "../../../../src/publisher/editorial/videoChecklistModel";
import { DistributionImport } from "../../../../src/analytics/admin/distribution/DistributionImport";

export const dynamic="force-dynamic";
export const revalidate=0;
export default async function AdminDistributionPage({searchParams}:{searchParams?:Record<string,string|string[]|undefined>}){
  const {user,profile,supabase}=await getPublisherPageSession();
  if(!user)redirect("/admin/login?returnTo=/admin/distribuicao");
  if(profile?.role!=="admin"||effectiveAdminFunction(profile.role,cookies().get(ADMIN_PREVIEW_COOKIE)?.value)!=="equipe")redirect("/admin/acesso-bloqueado");
  const history=searchParams?.view==="historico";
  if(history){
   const range=dateRange(typeof searchParams?.period==="string"?searchParams.period:"30");
   const [distribution,articleCounts]=await Promise.all([loadDistributionData(range.from,range.to,distributionFilters(searchParams??{}),distributionPage(searchParams??{})),getDashboardCounts()]);
   const inventory=socialProfiles.map(p=>({id:p.id,label:p.label,network:p.platform,locale:p.languages.join("/"),publication:getSocialEvidence(p.id).publication?.day??null}));
   return <div className="mx-auto w-full min-w-0 max-w-[100rem] space-y-5">
     <a href="/admin/distribuicao" className="text-sm underline">← Voltar ao checklist de vídeos</a>
     <DistributionPanel data={distribution} articleCounts={articleCounts} inventory={inventory} range={range} query={searchParams??{}}/>
     <details className="admin-panel p-4"><summary className="cursor-pointer font-semibold">Importar histórico de distribuição</summary><DistributionImport enabled={distribution.importEnabled}/></details>
   </div>;
  }
  const [checklist,gate]=await Promise.all([
   loadCompleteVideoChecklist(async (page)=>{try{const result=await supabase?.rpc("vi_video_checklist",{p_page:page});return result?.error?null:(result?.data as ChecklistPage|null)??null}catch{return null}}),
   supabase?.from("vi_distribution_gate").select("import_enabled").eq("singleton",true).maybeSingle()
  ]);
  const importEnabled=!gate?.error&&gate?.data?.import_enabled===true&&process.env.VI_DISTRIBUTION_IMPORT_ENABLED==="1";
  return <div className="mx-auto w-full min-w-0 max-w-[100rem] space-y-5">
   <header className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-paper/65">Varejo Investidor · Distribuição</p><h1 className="text-3xl font-serif text-paper">Distribuição de vídeos</h1></div><a href="/admin/distribuicao?view=historico" className="rounded-md border border-line/30 px-3 py-2 text-sm">Histórico e outros formatos ↗</a></header>
   <VideoChecklist {...checklist} admin importEnabled={importEnabled}/>
  </div>;
}
