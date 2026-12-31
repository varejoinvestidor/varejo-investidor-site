"use server";
import { canEditArticle, canPublish } from "../permissions";
import { getPublisherSession } from "../supabase/server";
import { getArticle } from "../articles/actions";
import { validateBulkDrafts, sourceRelatedArticleSlugs, type BulkSource, type VerifiedRelatedArticle } from "./bulkDraftValidation";

// Only the authenticated server can resolve approved source links to published translations.
async function verifiedRelatedArticles(supabase:NonNullable<Awaited<ReturnType<typeof getPublisherSession>>["supabase"]>,source:BulkSource):Promise<VerifiedRelatedArticle[]>{
  const slugs=sourceRelatedArticleSlugs(source);
  if(!slugs.length)return [];
  const {data:originals,error}=await supabase.from("articles").select("slug,translation_group_id").eq("language","pt").eq("status","published").in("slug",slugs);
  if(error||!originals)throw new Error("Não foi possível verificar os artigos relacionados.");
  const ids=[...new Set(originals.map(row=>row.translation_group_id).filter(Boolean))];
  if(!ids.length)return originals.map(row=>({sourceSlug:row.slug,locale:"pt",slug:row.slug}));
  const {data:translations,error:translationError}=await supabase.from("articles").select("language,slug,translation_group_id").eq("status","published").in("translation_group_id",ids).limit(250);
  if(translationError||!translations||translations.length===250)throw new Error("Não foi possível verificar todas as traduções relacionadas.");
  return originals.flatMap(original=>[
    {sourceSlug:original.slug,locale:"pt",slug:original.slug},
    ...translations.filter(row=>row.translation_group_id===original.translation_group_id).map(row=>({sourceSlug:original.slug,locale:row.language,slug:row.slug})),
  ]);
}

export async function previewBulkTranslation(sourceId:string, payload:string) {
  if(!["preview","write"].includes(process.env.PUBLISHER_BULK_TRANSLATION_MODE??""))return {ok:false as const,error:"Prévia de homologação desativada."};
  if(!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(sourceId)) return {ok:false as const,error:"Origem inválida."};
  const s=await getPublisherSession();
  if(!s.supabase||!s.user||!s.profile||!canPublish(s.profile.role))return {ok:false as const,error:"Sessão sem permissão de editor."};
  const original=await getArticle(sourceId);
  if(!original.ok||!original.data||!canEditArticle(s.profile.role,original.data.author_id,s.user.id))return {ok:false as const,error:"Origem indisponível."};
  try{
    const candidates=validateBulkDrafts(payload,original.data,await verifiedRelatedArticles(s.supabase,original.data));
    const {data,error}=await s.supabase.from("articles").select("id,title,slug,language,status,translation_group_id").in("language",candidates.map(x=>x.locale)).or(`translation_group_id.eq.${original.data.translation_group_id},slug.in.(${candidates.map(x=>x.slug).join(",")})`).limit(110);
    if(error||!data||data.length===110)return {ok:false as const,error:"Não foi possível conferir todos os conflitos."};
    return {ok:true as const,sourceStamp:original.data.updated_at,items:candidates.map(({content,...summary})=>{
      const existing=data.find(row=>row.language===summary.locale&&(row.translation_group_id===original.data!.translation_group_id||row.slug===summary.slug));
      return {...summary,state:existing?"blocked" as const:"preview" as const,existing:existing?{id:existing.id,status:existing.status}:null};
    })};
  }catch(error){
    const words=error instanceof SyntaxError ? "JSON inválido." : error instanceof Error ? error.message : "Pacote inválido.";
    return {ok:false as const,error:words};
  }
}

export async function insertBulkTranslationDrafts(sourceId:string,payload:string,confirmedStamp:string,selected:string[]) {
  if(process.env.PUBLISHER_BULK_TRANSLATION_MODE!=="write")return {ok:false as const,error:"Inserção de homologação desativada."};
  if(!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(sourceId)||!Array.isArray(selected)||selected.length<1||selected.length>5||new Set(selected).size!==selected.length)return {ok:false as const,error:"Seleção inválida."};
  const s=await getPublisherSession();
  if(!s.supabase||!s.user||!s.profile||!canPublish(s.profile.role))return {ok:false as const,error:"Sessão sem permissão de editor."};
  const original=await getArticle(sourceId);
  if(!original.ok||!original.data||!canEditArticle(s.profile.role,original.data.author_id,s.user.id)||original.data.updated_at!==confirmedStamp)return {ok:false as const,error:"Origem mudou; prepare nova prévia."};
  let items: ReturnType<typeof validateBulkDrafts>;
  try { items=validateBulkDrafts(payload,original.data,await verifiedRelatedArticles(s.supabase,original.data)).filter(item=>selected.includes(item.locale)); }
  catch {return {ok:false as const,error:"O arquivo não passou na nova validação."};}
  if(items.length!==selected.length)return {ok:false as const,error:"Seleção não corresponde ao arquivo validado."};
  const receipts:{locale:string;state:string;id:string|null;slug:string|null}[]=[];
  const {revalidatePath}=await import("next/cache");
  const {prepareBulkContent}=await import("./bulkDraftValidation");
  const {sanitizeTipTapForSave}=await import("../editor/youtubeEmbed");
  for(const item of items){
    const {data,error}=await s.supabase.rpc("vi_create_translation_draft",{
      p_source_id:sourceId,p_language:item.locale,p_expected_source_at:confirmedStamp,
      p_draft:{title:item.title,subtitle:item.subtitle,excerpt:item.excerpt,slug:item.slug,
        content:sanitizeTipTapForSave(prepareBulkContent(item))},
    }).maybeSingle<{receipt:string;article_id:string|null;article_slug:string|null}>();
    receipts.push({locale:item.locale,state:error||!data?"unverified":data.receipt,id:data?.article_id??null,slug:data?.article_slug??null});
    if(error||!data)break;
  }
  for(const item of items)if(!receipts.some(x=>x.locale===item.locale))receipts.push({locale:item.locale,state:"not_attempted",id:null,slug:null});
  if(receipts.some(x=>x.state==="created"))revalidatePath("/admin/artigos");
  return {ok:true as const,receipts};
}
