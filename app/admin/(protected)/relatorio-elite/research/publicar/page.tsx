import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdminPage } from "../../../../../../src/publisher/admin/requireAdminPage";
import { PUBLICATION_PATH,publicationSession,publicationWriteEnabled,validPeriod } from "../../../../../../src/elite/research/publicationAdmin";
import { publishEdition } from "../../../../../../src/elite/research/publicationActions";
import { saoPauloToday,periodBounds } from "../../../../../../src/elite/research/periods.mjs";
import { uuid,exactDecimal } from "../../../../../../src/elite/research/edition.mjs";

export const dynamic="force-dynamic";
export const metadata={title:"Elite Research | Central de publicação",robots:{index:false,follow:false}};
const field="admin-control min-h-11 rounded-lg border border-line/30 px-3 py-2 w-full";
const box="rounded-xl border border-line/20 bg-black/10 p-5 space-y-4";
const button="inline-flex rounded-lg border border-line/30 px-4 py-2 text-sm font-semibold";
const notices:Record<string,string>={disabled:"Publicação desativada nesta implantação.",invalid:"Confira os dados e a declaração de cobertura.",changed:"A fonte ou a contagem mudou. Faça a conferência novamente.",failed:"Não foi possível publicar. Verifique as travas, datas e a estrutura do banco."};
type Group={market:string;unit:string;instrument:string|null;venue:string|null;currency:string|null;count:number;wins:number;losses:number;neutral:number;total:string|null;min:string;max:string};
type Preview={kind:string;from:string;to:string;closed:boolean;enabled:boolean;stale:number;privateCount:number;digest:string;payload:{schemaVersion:number;eligible:number;groups:Group[]}};
const market:Record<string,string>={forex:"Forex",index:"Índices",commodity:"Commodities",crypto:"Criptoativos",equity:"Ações",etf:"ETFs",other:"Outros"};
const unit:Record<string,string>={pip:"Pips",index_point:"Pontos de índice",price_point:"Pontos de preço",percent:"Percentual",money:"Valor monetário"};
function previousDay(){const s=saoPauloToday();const d=new Date(s+"T12:00:00Z");d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10);}
export default async function PublicationPage({searchParams}:{searchParams?:{kind?:string;anchor?:string;notice?:string;published?:string}}){
 await requireAdminPage();
 const db=await publicationSession();if(!db)redirect("/admin");
 const kind=["day","week","month"].includes(searchParams?.kind??"")?searchParams!.kind!:"day";
 const anchor=validPeriod(kind,searchParams?.anchor??"")?searchParams!.anchor!:previousDay();
 const bounds=periodBounds(kind,anchor);
 const res=await db.rpc("prepare_elite_research_publication",{p_kind:kind,p_anchor:anchor});
 const p=res.error?null:res.data as Preview;
 const ready=Boolean(p?.enabled&&p?.closed&&p?.stale===0&&publicationWriteEnabled());
 const published=uuid(searchParams?.published)?searchParams?.published:null;
 const notice=typeof searchParams?.notice==="string"&&Object.prototype.hasOwnProperty.call(notices,searchParams.notice)?notices[searchParams.notice]:null;
 return <div className="space-y-6 text-paper">
  <header className="space-y-2"><Link href="/admin/relatorio-elite/research" className="text-xs text-paper/65">← Conferência de resultados</Link><h1 className="font-serif text-3xl md:text-4xl">Elite Research | Central de publicação</h1><p className="max-w-3xl text-paper/70">A direção certifica a cobertura, congela uma edição e distribui o mesmo conjunto de resultados em 24 idiomas. Nenhum relatório é publicado automaticamente.</p></header>
  <section className={box}><div className="flex flex-wrap justify-between gap-3"><div><h2 className="font-serif text-xl">Modelo editorial</h2><p className="text-sm text-paper/70">Documento A4, gráficos, tabela por unidade, metodologia e localização RTL.</p></div><Link className={button} target="_blank" href="/elite-research-edition/preview?lang=pt">Abrir amostra fictícia</Link></div></section>
  <section className={box}><h2 className="font-serif text-xl">Selecionar fechamento</h2>
   <form method="get" className="flex flex-wrap items-end gap-3"><label>Período<select name="kind" className={field} defaultValue={kind}><option value="day">Diário</option><option value="week">Semanal</option><option value="month">Mensal</option></select></label><label>Data de referência<input required type="date" name="anchor" defaultValue={anchor} className={field} max={saoPauloToday()}/></label><button type="submit" className={button}>Consultar</button></form>
   <p>{bounds.from} a {bounds.to} · Horário de São Paulo</p>
   {notice&&<p role="status">{notice}</p>}
   {published&&<p role="status"><Link href={"/elite-research-edition/"+published+"?lang=pt"} target="_blank" className="underline">Abrir edição registrada</Link></p>}
   {!p?<p role="alert">O esquema de publicação não está disponível. A migração precisa ser instalada e verificada antes de produzir edições oficiais.</p>:<>
   <div className="grid gap-3 sm:grid-cols-3">{[["Conferências elegíveis",p.payload.eligible],["Públicas desatualizadas",p.stale],["Reservadas excluídas",p.privateCount]].map(([l,n])=><div key={l} className="rounded border border-line/20 p-3"><small>{l}</small><div className="font-serif text-2xl">{n}</div></div>)}</div>
   <p>{p.closed?"Período encerrado.":"Período em andamento: publicação bloqueada."} {ready?"Edição pode ser certificada após conferência documental.":"Publicação bloqueada por configuração ou pendência."}</p>
   <div className="overflow-auto"><table className="w-full text-sm"><thead><tr>{["Mercado","Unidade","Operações","Positivas / negativas / neutras","Total","Mín.","Máx."].map(v=><th key={v} className="text-left p-2">{v}</th>)}</tr></thead><tbody>{p.payload.groups.map((g,i)=><tr key={i} className="border-t border-line/15">{[market[g.market],unit[g.unit]+" "+[g.currency,g.instrument,g.venue].filter(Boolean).join(" · "),g.count,g.wins+" / "+g.losses+" / "+g.neutral,exactDecimal(g.total,"pt",true),exactDecimal(g.min,"pt"),exactDecimal(g.max,"pt")].map((v,j)=><td className="p-2" key={j}>{v}</td>)}</tr>)}</tbody></table></div>
   <form action={publishEdition} className="space-y-4 border-t border-line/20 pt-4">
    <input type="hidden" name="kind" value={kind}/><input type="hidden" name="anchor" value={anchor}/><input type="hidden" name="digest" value={p.digest}/>
    <h3 className="font-serif text-xl">Certificação de cobertura</h3><p className="text-sm text-paper/70">Compare o período inteiro com a fonte documental oficial, inclusive dias sem sinais. A ausência de registros verificados, por si só, não comprova zero sinais. A referência é privada.</p>
    <div className="grid gap-3 md:grid-cols-2"><label>Quantidade de sinais públicos encerrados na fonte<input name="expected_count" required type="number" step="1" min="0" className={field} placeholder="Digite a contagem independente"/></label><label>Referência do registro de encerramentos<input name="ledger_ref" required maxLength={200} className={field} placeholder="ID de evidência, sem credenciais"/></label></div>
    <label className="flex gap-2 items-start"><input name="confirm" type="checkbox" required/><span>Conferi toda a cobertura do período, incluindo a quantidade, unidades, resultados e eventuais ausências. Autorizo a criação desta edição de homologação.</span></label>
    <button className={button+" disabled:opacity-40"} disabled={!ready} type="submit">Certificar e registrar edição</button>
   </form></>}
  </section>
 </div>;
}
