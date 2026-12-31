import {opsCommand,opsImport} from "../../../src/publisher/operations/actions";
import {OpsPanel} from "../../../src/publisher/operations/OpsPanel";
import {loadOperations} from "../../../src/publisher/operations/data";
import {redirect} from "next/navigation";
import Link from "next/link";
import {getPublisherPageSession} from "../../../src/publisher/supabase/server";
import {VideoChecklist} from "../../../src/publisher/editorial/VideoChecklist";
import {loadCompleteVideoChecklist,type ChecklistPage} from "../../../src/publisher/editorial/videoChecklistModel";
import {ArticleForm,ReceiptForm} from "../../../src/publisher/editorial/Forms";
import {canEnterEditorial} from "../../../src/publisher/editorial/policy";

export const dynamic="force-dynamic";
export const revalidate=0;
type Part={identity_key:string;network:string;account_key:string;locale:string;edition_key:string;topic_key:string;format:string;part_type:string;part_index:string;part_count:string;observed_at:string;status:string;receipt_id:string|null;permalink:string|null;conflict_codes:string[]};
export default async function EditorialPage({searchParams}:{searchParams?:Record<string,string|undefined>}){
 const {supabase,user,profile}=await getPublisherPageSession();
 if(!user)redirect("/admin/login?returnTo=/admin/editorial");
 const enabled=process.env.VI_EDITORIAL_ACCESS_ENABLED==="1";
 if(!supabase||profile||!enabled) return <p className="mx-auto max-w-xl p-10 text-paper">Área editorial restrita. A aprovação pela direção é necessária.</p>;
 const page=Math.max(1,Math.min(5000,Number.parseInt(searchParams?.page??"1",10)||1));
 const {data,error}=await supabase.rpc("vi_editorial_workspace",{p_page:page});
 const allowed=canEnterEditorial({user:!!user,profile:!!profile,approved:!error&&!!data,enabled});
 if(!allowed)return <p className="mx-auto max-w-xl p-10 text-paper">Acesso editorial não aprovado ou indisponível.</p>;
 const checklist=await loadCompleteVideoChecklist(async (p)=>{try{const result=await supabase.rpc("vi_video_checklist",{p_page:p});return result.error?null:(result.data as ChecklistPage|null)??null}catch{return null}});
 const operations=await loadOperations(searchParams??{});
 const locales=Array.isArray(data.article_locales)?data.article_locales as string[]:[];
 const parts:Part[]=Array.isArray(data.parts)?data.parts:[];
 return <main className="mx-auto max-w-[100rem] min-w-0 space-y-6 p-4 text-paper sm:p-8">
 <header><p className="text-xs uppercase text-paper/60">Varejo Investidor</p><h1 className="text-3xl font-bold">Central editorial</h1><p className="mt-2 text-sm">Operador: {data.label}. Apenas suas contas e artigos autorizados.</p></header>
 {operations?<OpsPanel handlers={{command:opsCommand,importWork:opsImport}} snapshot={operations} base="/admin/editorial" query={searchParams??{}}/>:null}
 <VideoChecklist {...checklist} admin={false}/>
 {locales.length>0?<details className="admin-panel space-y-4 p-4"><summary className="cursor-pointer text-xl font-bold">Artigos</summary>{page===1?<details className="admin-panel p-4"><summary>Novo rascunho</summary><ArticleForm locales={locales}/></details>:null}
 {Array.isArray(data.articles)?data.articles.map((a:Parameters<typeof ArticleForm>[0]["article"])=>a?<article key={a.id} className="admin-panel p-4"><h3>{a.title} · {a.language} · {a.status}</h3>{a.status==="draft"?<details><summary>Editar rascunho</summary><ArticleForm key={a.updated_at} locales={locales} article={a}/></details>:<p>Acesso somente leitura após sair do rascunho.</p>}</article>:null):null}</details>:null}
 <details className="admin-panel space-y-4 p-4"><summary className="cursor-pointer text-xl font-bold">Outros formatos · comprovantes</summary><p className="text-sm text-paper/65">Esta tela registra comprovantes, não faz publicações nem confunde relato do operador com confirmação independente.</p>
 {parts.length===0?<p>Nenhuma parte disponível no recorte autorizado.</p>:parts.map(p=><article key={p.identity_key} className="admin-panel break-words p-4">
 <h3 className="font-semibold">{p.network} · {p.account_key} · {p.locale}</h3><p>{p.topic_key} · {p.edition_key} · {p.format} · parte {p.part_index}/{p.part_count??"N/D"} ({p.part_type})</p>
 <p>Estado: {p.conflict_codes.length?"Conflito, conciliar":p.status}</p>{p.receipt_id?<p>Recibo: {p.receipt_id}</p>:null}{p.permalink?<p>Link: {p.permalink}</p>:null}
 {!p.conflict_codes.length&&["ready","reserved","scheduled","accepted"].includes(p.status)?<ReceiptForm key={p.observed_at} identity={p.identity_key} expected={p.observed_at}/>:null}
 </article>)}
 <nav className="flex gap-4">{page>1?<Link href={`?page=${page-1}`}>Anterior</Link>:null}<span>Página {page}</span><Link href={`?page=${page+1}`}>Próxima</Link></nav></details>
 </main>;
}
