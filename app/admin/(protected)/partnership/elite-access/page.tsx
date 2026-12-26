import Link from 'next/link';
import {getPublisherSession} from '../../../../../src/publisher/supabase/server';
import {requirePartnershipRestrictedPage} from '../../../../../src/publisher/admin/requireAdminPage';
import {ACCESS_LOCALES,ACCESS_PROVIDERS,PROVIDER_LABELS,brtDate,localeNames} from '../../../../../src/partnership/elite-access/model';
import {accessListFilters,accessListHref,collisionKey,loadAccessList,ACCESS_PAGE_SIZE,type AccessBucket} from '../../../../../src/partnership/elite-access/list';
import {AccessForm,AccessRowCard} from './access-form';
export const dynamic='force-dynamic';
const control='admin-control block w-full rounded border border-line/40 p-2 text-sm';
const messages:Record<string,string>={saved:'Registro salvo. Nenhuma retirada foi executada.',invalid:'Revise os quatro dígitos, o idioma, a origem, a data e confirme a fonte.',confirm_removal:'A retirada precisa ser conferida no grupo antes de ser marcada.',duplicate:'Há um registro com o mesmo final, idioma, origem e vencimento. Confira o provedor antes de cadastrar separadamente.',unavailable:'Não foi possível gravar. Nenhum resultado deve ser presumido.',changed:'Registro mudou desde a consulta. Reabra e confira.'};
export default async function Page({searchParams}:{searchParams?:{result?:string;locale?:string;provider?:string;bucket?:string;page?:string}}){
 await requirePartnershipRestrictedPage();
 const {supabase}=await getPublisherSession();
 const now=brtDate();
 const filters=accessListFilters(searchParams);
 const {locale,provider,bucket}=filters;
 const list=supabase?await loadAccessList(supabase,filters,now).catch(()=>null):null;
 const count=(b:AccessBucket)=>list?.globalCounts[b]??'N/D';
 const error=!list||list.error;
 const currentFilters={...filters,page:list?.page??1};
  return <main className="space-y-6 min-w-0"><nav className="flex flex-wrap gap-3 text-sm"><Link href="/admin/partnership/financeiro">← Financeiro global</Link><Link href="/admin/partnership/lastlink/assinaturas">Assinaturas Lastlink</Link></nav><header><h1 className="font-serif text-3xl md:text-4xl">Elite | Controle de vencimentos</h1><p className="text-sm text-paper/75">Acesso restrito à direção. Somente final de quatro dígitos, idioma e vencimento; origem e situação são controles operacionais. Não há ação de cobrança, cancelamento ou retirada automática neste painel.</p></header>
 <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[['Vencidas a conferir','vencidas'],['Vencem hoje','hoje'],['Próximos 7 dias','proximos_7'],['Sem data confirmada','sem_data'],['Futuras','futuras'],['Retirada confirmada','retirada']].map(([label,key])=><article className="admin-panel p-4" key={key}><h2 className="text-sm font-semibold">{label}</h2><b className="text-3xl">{count(key as AccessBucket)}</b></article>)}</div>
 <section className="admin-panel p-4 space-y-3"><h2 className="font-serif text-xl">Como conferir</h2><p><strong>Lastlink:</strong> verificar se a validade terminou e se a retirada automática do grupo aconteceu. <strong>Stripe:</strong> conferir pagamento/renovação e identidade; se o acesso efetivamente expirou, retirar manualmente no grupo correto. Final de telefone pode coincidir; nunca remova apenas pelos quatro dígitos.</p></section>
 {searchParams?.result&&messages[searchParams.result]&&<p role="status" className="admin-panel p-4">{messages[searchParams.result]}</p>}
 {error?<p role="alert">Base não disponível ou leitura incompleta. N/D, não é zero clientes. Nenhum processo de retirada deve ser iniciado.</p>:<>
 <section className="admin-panel p-4 space-y-3"><h2 className="font-serif text-xl">Cadastrar assinatura Elite</h2><AccessForm filters={currentFilters}/></section>
 <form method="get" className="admin-panel p-4 grid sm:grid-cols-4 gap-3"><label>Idioma<select className={control} name="locale" defaultValue={locale??''}><option value="">Todos</option>{ACCESS_LOCALES.map(v=><option key={v} value={v}>{localeNames[v]}</option>)}</select></label><label>Origem<select className={control} name="provider" defaultValue={provider??''}><option value="">Todas</option>{ACCESS_PROVIDERS.map(v=><option key={v} value={v}>{PROVIDER_LABELS[v]}</option>)}</select></label><label>Vencimento<select className={control} name="bucket" defaultValue={bucket??''}><option value="">Todos</option><option value="vencidas">Vencidas</option><option value="hoje">Hoje</option><option value="proximos_7">Próximos 7 dias</option><option value="futuras">Futuras</option><option value="sem_data">Sem data</option><option value="retirada">Retirada confirmada</option></select></label><button className="rounded border border-line/40 self-end p-2">Filtrar</button></form>
 <section className="admin-panel p-3 sm:p-4 space-y-3">
  <h2 className="font-serif text-xl">Assinaturas cadastradas: {list!.filteredTotal} de {list!.total}</h2>
  {list!.total===0&&<p>Nenhuma assinatura cadastrada nesta base. Isso não representa ausência de clientes no provedor.</p>}
  {list!.total!==0&&list!.filteredTotal===0&&<p>Nenhuma assinatura corresponde aos filtros escolhidos.</p>}
  {list!.rows.map(r=><AccessRowCard key={r.id} row={r} now={now} collision={list!.collisions.get(collisionKey(r))??'unknown'} filters={currentFilters}/>)}
  {list!.filteredTotal!>0&&<nav aria-label="Paginação das assinaturas" className="flex flex-wrap items-center justify-between gap-3 border-t border-line/20 pt-3">
   <p className="text-sm text-paper/75">Exibindo {list!.from+1}–{Math.min(list!.from+ACCESS_PAGE_SIZE,list!.filteredTotal!)} de {list!.filteredTotal} · Página {list!.page} de {list!.pages}</p>
   <div className="flex flex-wrap gap-2">
    {list!.page>1&&<Link href={accessListHref({...filters,page:1})} className="rounded border border-line/40 px-3 py-2 text-sm">Primeira</Link>}
    {list!.page>1&&<Link href={accessListHref({...filters,page:list!.page-1})} className="rounded border border-line/40 px-3 py-2 text-sm">Anterior</Link>}
    {list!.page<list!.pages&&<Link href={accessListHref({...filters,page:list!.page+1})} className="rounded border border-line/40 px-3 py-2 text-sm">Próxima</Link>}
    {list!.page<list!.pages&&<Link href={accessListHref({...filters,page:list!.pages})} className="rounded border border-line/40 px-3 py-2 text-sm">Última</Link>}
   </div>
  </nav>}
 </section></>}
 </main>
}
