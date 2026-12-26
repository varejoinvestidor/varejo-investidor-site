import Link from 'next/link';
import {getPublisherSession} from '../../../../../src/publisher/supabase/server';
import {requirePartnershipRestrictedPage} from '../../../../../src/publisher/admin/requireAdminPage';
import {ACCESS_LOCALES,ACCESS_PROVIDERS,ACCESS_STATES,STATE_LABELS,PROVIDER_LABELS,brtDate,dueBucket,reviewHint,suffixCollision,type AccessRow} from '../../../../../src/partnership/elite-access/model';
import {saveEliteAccess} from './actions';
export const dynamic='force-dynamic';
const control='admin-control block w-full rounded border border-line/40 p-2 text-sm';
const messages:Record<string,string>={saved:'Registro salvo. Nenhuma retirada foi executada.',invalid:'Revise os quatro dígitos, o idioma, a origem, a data e confirme a fonte.',confirm_removal:'A retirada precisa ser conferida no grupo antes de ser marcada.',duplicate:'Há um registro com o mesmo final, idioma, origem e vencimento. Confira o provedor antes de cadastrar separadamente.',unavailable:'Não foi possível gravar. Nenhum resultado deve ser presumido.',changed:'Registro mudou desde a consulta. Reabra e confira.'};
const localeNames:Record<string,string>={pt:'Português',en:'Inglês',es:'Espanhol',fr:'Francês',de:'Alemão',it:'Italiano',ar:'Árabe',fa:'Persa',hi:'Hindi',ur:'Urdu',bn:'Bengali',tr:'Turco',ru:'Russo',id:'Indonésio',vi:'Vietnamita',th:'Tailandês',tl:'Filipino',zh:'Chinês',ja:'Japonês',ko:'Coreano',pl:'Polonês',he:'Hebraico',uk:'Ucraniano',ms:'Malaio'};
function AccessForm({row}:{row?:AccessRow}){return <form action={saveEliteAccess} className="space-y-3">
 {row&&<><input type="hidden" name="id" value={row.id}/><input type="hidden" name="updated_at" value={row.updated_at}/></>}
 <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
  <label>Final do telefone<input className={control} name="phone_last4" inputMode="numeric" pattern="[0-9]{4}" minLength={4} maxLength={4} autoComplete="off" required defaultValue={row?.phone_last4}/></label>
  <label>Idioma do canal<select className={control} name="locale" required defaultValue={row?.locale??''}><option value="" disabled>Selecione</option>{ACCESS_LOCALES.map(v=><option value={v} key={v}>{localeNames[v]}</option>)}</select></label>
  <label>Origem<select className={control} name="provider" required defaultValue={row?.provider??''}><option value="" disabled>Selecione</option>{ACCESS_PROVIDERS.map(v=><option value={v} key={v}>{PROVIDER_LABELS[v]}</option>)}</select></label>
  <label>Vencimento<input className={control} name="expires_on" type="date" defaultValue={row?.expires_on??''}/></label>
 </div>
 <label>Situação da conferência<select className={control} name="review_state" defaultValue={row?.review_state??'conferir'}>{ACCESS_STATES.map(v=><option value={v} key={v}>{STATE_LABELS[v]}</option>)}</select></label>
 <label className="flex gap-2 items-start"><input type="checkbox" name="source_verified" required/>Conferi o cadastro no provedor e não estou inferindo a identidade pelo final do telefone.</label>
 {!row&&<label className="flex gap-2 items-start"><input type="checkbox" name="separate_subscription"/>Se houver final e data iguais, confirmei que é uma assinatura distinta.</label>}
 <label className="flex gap-2 items-start"><input type="checkbox" name="removal_verified"/>Somente para marcar retirada confirmada: conferi o acesso no WhatsApp.</label>
 <button className="rounded border border-line/40 px-4 py-2 font-semibold">{row?'Salvar conferência':'Cadastrar Elite'}</button>
 </form>}
export default async function Page({searchParams}:{searchParams?:{result?:string;locale?:string;provider?:string;bucket?:string}}){
 await requirePartnershipRestrictedPage();
 const {supabase}=await getPublisherSession();
 const now=brtDate();let rows:AccessRow[]=[];let error=false;
 if(!supabase)error=true;else{
  // Paginar e nunca interpretar uma resposta incompleta como zero assinaturas.
  for(let from=0;from<100000;from+=500){const {data,error:readError}=await supabase.from('elite_access_registry').select('id,phone_last4,locale,provider,expires_on,review_state,checked_at,updated_at').order('expires_on',{ascending:true,nullsFirst:false}).order('id').range(from,from+499);if(readError||!Array.isArray(data)){error=true;rows=[];break;}rows.push(...data as AccessRow[]);if(data.length<500)break;if(from===99500){error=true;rows=[];}}
 }
 const locale=searchParams?.locale,provider=searchParams?.provider,bucket=searchParams?.bucket;
 const filtered=rows.filter(r=>(!locale||locale===r.locale)&&(!provider||provider===r.provider)&&(!bucket||bucket===dueBucket(r,now)));
 const count=(b:string)=>error?'N/D':rows.filter(x=>dueBucket(x,now)===b).length;
 return <main className="space-y-6 min-w-0"><nav className="flex flex-wrap gap-3 text-sm"><Link href="/admin/partnership/financeiro">← Financeiro global</Link><Link href="/admin/partnership/lastlink/assinaturas">Assinaturas Lastlink</Link></nav><header><h1 className="font-serif text-3xl md:text-4xl">Elite | Controle de vencimentos</h1><p className="text-sm text-paper/75">Acesso restrito à direção. Somente final de quatro dígitos, idioma e vencimento; origem e situação são controles operacionais. Não há ação de cobrança, cancelamento ou retirada automática neste painel.</p></header>
 <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[['Vencidas a conferir','vencidas'],['Vencem hoje','hoje'],['Próximos 7 dias','proximos_7'],['Sem data confirmada','sem_data'],['Futuras','futuras'],['Retirada confirmada','retirada']].map(([label,key])=><article className="admin-panel p-4" key={key}><h2 className="text-sm font-semibold">{label}</h2><b className="text-3xl">{count(key)}</b></article>)}</div>
 <section className="admin-panel p-4 space-y-3"><h2 className="font-serif text-xl">Como conferir</h2><p><strong>Lastlink:</strong> verificar se a validade terminou e se a retirada automática do grupo aconteceu. <strong>Stripe:</strong> conferir pagamento/renovação e identidade; se o acesso efetivamente expirou, retirar manualmente no grupo correto. Final de telefone pode coincidir; nunca remova apenas pelos quatro dígitos.</p></section>
 {searchParams?.result&&messages[searchParams.result]&&<p role="status" className="admin-panel p-4">{messages[searchParams.result]}</p>}
 {error?<p role="alert">Base não disponível ou leitura incompleta. N/D, não é zero clientes. Nenhum processo de retirada deve ser iniciado.</p>:<>
 <section className="admin-panel p-4 space-y-3"><h2 className="font-serif text-xl">Cadastrar assinatura Elite</h2><AccessForm/></section>
 <form method="get" className="admin-panel p-4 grid sm:grid-cols-4 gap-3"><label>Idioma<select className={control} name="locale" defaultValue={locale??''}><option value="">Todos</option>{ACCESS_LOCALES.map(v=><option key={v} value={v}>{localeNames[v]}</option>)}</select></label><label>Origem<select className={control} name="provider" defaultValue={provider??''}><option value="">Todas</option>{ACCESS_PROVIDERS.map(v=><option key={v} value={v}>{PROVIDER_LABELS[v]}</option>)}</select></label><label>Vencimento<select className={control} name="bucket" defaultValue={bucket??''}><option value="">Todos</option><option value="vencidas">Vencidas</option><option value="hoje">Hoje</option><option value="proximos_7">Próximos 7 dias</option><option value="futuras">Futuras</option><option value="sem_data">Sem data</option><option value="retirada">Retirada confirmada</option></select></label><button className="rounded border border-line/40 self-end p-2">Filtrar</button></form>
 <section className="admin-panel p-4 space-y-3"><h2 className="font-serif text-xl">Assinaturas cadastradas: {filtered.length} de {rows.length}</h2>{rows.length===0&&<p>Nenhuma assinatura cadastrada nesta base. Isso não representa ausência de clientes no provedor.</p>}{filtered.map(r=><details key={r.id} className="border-b border-line/20 py-3"><summary className="cursor-pointer"><div className="inline-grid w-[95%] gap-2 sm:grid-cols-4"><strong>•••• {r.phone_last4}{suffixCollision(rows,r)&&<span className="text-xs block font-normal">Final repetido; conferir identidade</span>}</strong><span>{localeNames[r.locale]}</span><span>{r.expires_on?r.expires_on.split('-').reverse().join('/'):'N/D'}</span><span>{PROVIDER_LABELS[r.provider]} · {STATE_LABELS[r.review_state]}</span></div></summary><p className="py-2 text-sm">{reviewHint(r,now)}</p><AccessForm row={r}/></details>)}</section></>}
 </main>
}
