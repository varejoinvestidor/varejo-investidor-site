import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ADMIN_PREVIEW_COOKIE } from "../../../../src/publisher/admin/access";
import { requirePartnershipPage } from "../../../../src/publisher/admin/requireAdminPage";
import { createPublisherServiceClient } from "../../../../src/publisher/supabase/service";
import { summarizeVerifiedCounts } from "../../../../src/partnership/finance/overviewCounts";

export const dynamic="force-dynamic";
const display=(n:number|null)=>n===null?"N/D":String(n);
export default async function PartnershipOverviewPage(){
 const profile=await requirePartnershipPage();
 const direction=profile.role==="admin";
 if(direction&&cookies().get(ADMIN_PREVIEW_COOKIE)?.value==="afiliado")redirect("/admin/partnership/minha-operacao");
 const db=createPublisherServiceClient();
 const signal=AbortSignal.timeout(5000);
 async function count(table:string,filter:Record<string,string>={}){
  if(!db)return null;
  let q=db.from(table).select("id",{count:"exact",head:true});
  for(const [k,v] of Object.entries(filter))q=q.eq(k,v);
  try {const r=await q.abortSignal(signal);return r.error?null:r.count??null;}catch{return null;}
 }
 const accountLabels=[["Cadastros no portal",{}],["Aguardando aprovação",{status:"pending"}],["Aprovados",{status:"approved"}],["Suspensos",{status:"suspended"}],["Rejeitados",{status:"rejected"}],["Kits liberados",{status:"approved",kit_released:"true"}]] as const;
 const oldLabels=[["Registros comerciais","partnership_partners",{}],["Afiliados ativos (comercial)","partnership_partners",{kind:"affiliate",status:"active"}],["Líderes ativos","partnership_partners",{kind:"leader",status:"active"}],["Coprodutores ativos","partnership_partners",{kind:"coproducer",status:"active"}],["Canais cadastrados","partnership_whatsapp_channels",{}],["Analistas ativos","partnership_analysts",{status:"active"}],["Escritórios em operação","partnership_offices",{status:"operating"}],["Corretoras cadastradas","partnership_brokerages",{}]] as const;
 async function grouped(table:string,columns:string,filters:ReadonlyArray<Record<string,string>>):Promise<(number|null)[]>{
  // One bounded projection for small verified-complete tables, no names or identifiers.
  // In large/unavailable tables, exact head counts preserve totals without scanning into memory.
  if(!db)return filters.map(()=>null);
  try{
   const r=await db.from(table).select(columns,{count:"exact"}).limit(500).abortSignal(signal);
   const aggregate=r.error?null:summarizeVerifiedCounts(r.data as unknown as Record<string,unknown>[]|null,r.count,filters);
   if(aggregate)return aggregate;
  }catch{/* fallback stays bounded by the same deadline */}
  if(signal.aborted)return filters.map(()=>null);
  return Promise.all(filters.map(filter=>count(table,filter)));
 }
 const [portal,partnerCounts,remainingLegacy,orders]=await Promise.all([
  direction?grouped("affiliate_portal_accounts","status,kit_released",accountLabels.map(([,filters])=>filters)):Promise.resolve([]),
  grouped("partnership_partners","kind,status",oldLabels.slice(0,4).map(([, ,filters])=>filters)),
  Promise.all(oldLabels.slice(4).map(([,table,filters])=>count(table,filters))),
  direction?count("partnership_lastlink_orders"):Promise.resolve(null),
 ]);
 const legacy=[...partnerCounts,...remainingLegacy];
 function Cards({items}:{items:{label:string;value:number|null}[]}){return <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{items.map(c=><article key={c.label} className="admin-panel p-4"><p className="text-xs text-paper/65">{c.label}</p><p className="mt-2 text-2xl">{display(c.value)}</p></article>)}</div>}
 return <div className="space-y-6"><header><h1 className="font-serif text-3xl">Partners · visão geral</h1><p className="text-sm text-paper/70">Acompanhe implantação, operação comercial e evolução. N/D indica dado indisponível, não zero.</p></header>
 {direction&&<><nav className="flex flex-wrap gap-3"><Link href="/admin/partnership/implantacao" className="rounded border border-line/30 px-3 py-2">Cadastro, aprovação e desempenho</Link><Link href="/admin/partnership/minha-operacao" className="rounded border border-line/30 px-3 py-2">Prévia do afiliado</Link><Link href="/admin/partnership/financeiro" className="rounded border border-line/30 px-3 py-2 font-semibold">Financeiro global e rankings</Link><Link href="/admin/partnership/lastlink" className="rounded border border-line/30 px-3 py-2">Conciliação Lastlink</Link></nav>
 <section className="space-y-3"><h2 className="font-serif text-xl">Portal de implantação</h2><Cards items={accountLabels.map(([label],i)=>({label,value:portal[i]??null}))}/><p className="text-sm text-paper/70">Aprovação de login e liberação do kit são distintas de registro comercial e contrato.</p></section></>}
 <section className="space-y-3"><h2 className="font-serif text-xl">Operação comercial e institucional</h2><Cards items={oldLabels.map(([label],i)=>({label,value:legacy[i]??null}))}/><p className="text-sm text-paper/70">Base comercial separada do portal. Não somar as duas bases: a mesma pessoa pode existir em ambas. Não há atribuição automática por semelhança de nome ou e-mail.</p></section>
 {direction&&<section className="space-y-3"><h2 className="font-serif text-xl">Financeiro</h2><Cards items={[{label:"Pedidos Lastlink registrados (não necessariamente pagos)",value:orders}]}/><p className="text-sm text-paper/70">Vendas atribuídas, elegibilidade, liquidação e repasse devem ser conciliados separadamente. Consulte os demonstrativos oficiais. Relatórios individuais declarados não substituem o financeiro.</p></section>}
 </div>;
}
