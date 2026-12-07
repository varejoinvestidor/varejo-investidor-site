import { EliteFaqAnswerField } from "../../../../../src/components/elite/EliteFaqAnswerField";
import { ELITE_FAQ_PRODUCT, eliteFaqCategories } from "../../../../../src/elite/faq/catalog";
import { saveEliteFaqQuestion } from "../../../../../src/elite/faq/adminActions";
import { SUPPORTED_LOCALES, isSupportedLocale } from "../../../../../src/i18n/locales";
import { requireAdminPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";

const field = "border border-white/15 bg-transparent px-3 py-2";
const states = [
  ["draft", "Rascunho"], ["editorial_review", "Revisão editorial"], ["legal_review", "Revisão jurídica"],
  ["approved", "Aprovado"], ["published", "Publicado / programado"], ["disabled", "Desativado"], ["archived", "Arquivado"],
] as const;
type Q = { id: string; slug: string; category_id: string; position: number; priority: boolean; status: string; editorial_status: string; legal_status: string; updated_at: string; publish_at: string | null; keywords: string };
type Copy = { question_id: string; question: string; answer: string; language: string; status: string; needs_review: boolean };

function Editor({ row, copy, language, original }: { row?: Q; copy?: Copy; language: string; original?: Copy }) {
  return <form action={saveEliteFaqQuestion} className="grid max-w-3xl gap-3 border border-white/15 p-4">
    <input type="hidden" name="language" value={language} />
    <input type="hidden" name="expected" value={row?.updated_at ?? ""} />
    <label>Slug <input className={field} name="slug" required readOnly={Boolean(row)} defaultValue={row?.slug} pattern="[a-z0-9-]+" maxLength={120} /></label>
    <label>Categoria <select className={field} name="category" defaultValue={row?.category_id.replace(/^elite-/, "")}>
      {eliteFaqCategories.map(({id,label}) => <option key={id} value={id}>{label}</option>)}
    </select></label>
    <label>Ordem <input className={field} name="position" type="number" min={1} max={5000} defaultValue={row?.position ?? 41} required /></label>
    <label className="grid gap-1">Pergunta <input className={field} name="question" required maxLength={180} defaultValue={copy?.question} /></label>
    <EliteFaqAnswerField initial={copy?.answer ?? ""} />
    {language !== "pt" && original && <p>Original: {original.question} — {original.answer}</p>}
    {copy?.needs_review && <p>Tradução precisa de revisão por mudança no original.</p>}
    <label>Palavras-chave <input className={field} name="keywords" maxLength={240} defaultValue={row?.keywords} /></label>
    <label>Status da pergunta <select className={field} name="status" defaultValue={row?.status ?? "draft"}>
      {states.map(([value,label]) => <option key={value} value={value}>{label}</option>)}
    </select></label>
    <label>Status deste idioma <select className={field} name="translationStatus" defaultValue={copy?.status ?? "draft"}>
      <option value="draft">Rascunho</option><option value="published">Publicado</option><option value="disabled">Desativado</option>
    </select></label>
    <label>Publicar a partir de (UTC) <input className={field} type="datetime-local" name="publishAt" defaultValue={row?.publish_at ? new Date(row.publish_at).toISOString().slice(0,16) : ""} /></label>
    <label><input type="checkbox" name="priority" defaultChecked={row?.priority} /> Prioritária</label>
    <label><input type="checkbox" name="editorial" defaultChecked={row?.editorial_status === "approved"} /> Revisão editorial aprovada</label>
    <label><input type="checkbox" name="legal" defaultChecked={row?.legal_status === "approved"} /> Revisão jurídica aprovada</label>
    <button className="w-fit border px-5 py-2 font-bold" type="submit">Salvar</button>
  </form>;
}

export default async function EliteFaqAdmin({ searchParams }: { searchParams?: { lang?: string; q?: string } }) {
  await requireAdminPage();
  const requested = searchParams?.lang;
  const language = requested && isSupportedLocale(requested) ? requested : "pt";
  const db = createPublisherServiceClient();
  if (!db) return <p>Configure o Supabase e aplique a migration do FAQ Elite para acessar a gestão.</p>;
  const [qResult, stats, setting, history] = await Promise.all([
    db.from("institutional_faq_questions").select("id,slug,category_id,position,priority,status,editorial_status,legal_status,updated_at,publish_at,keywords")
      .eq("product", ELITE_FAQ_PRODUCT).order("position").limit(500),
    db.rpc("vi_elite_faq_event_summary", { from_date: new Date(Date.now() - 30 * 86400000).toISOString() }),
    db.from("institutional_faq_settings").select("section_visible").eq("product", ELITE_FAQ_PRODUCT).maybeSingle(),
    db.from("institutional_faq_audit_logs").select("id,action,actor,detail,created_at").eq("product", ELITE_FAQ_PRODUCT).order("created_at", { ascending: false }).limit(20),
  ]);
  if (qResult.error || setting.error || !setting.data) return <p>FAQ Elite indisponível. Confira a migration e a conexão com o Supabase.</p>;
  const rows = qResult.data as Q[];
  const ids = rows.map(row => row.id);
  const copyResult = ids.length ? await db.from("institutional_faq_question_translations")
    .select("question_id,language,question,answer,status,needs_review").in("question_id", ids)
    .in("language", language === "pt" ? ["pt"] : ["pt",language]) : { data: [], error: null };
  if (copyResult.error) return <p>Traduções indisponíveis.</p>;
  const copies = copyResult.data as Copy[];
  const copyById = new Map(copies.filter(c=>c.language===language).map(c=>[c.question_id,c]));
  const ptById = new Map(copies.filter(c=>c.language==="pt").map(c=>[c.question_id,c]));
  const selected = rows.find(row => row.slug===searchParams?.q);
  return <div className="grid gap-5">
    <h1 className="text-3xl font-bold">FAQ Elite · VI Research</h1>
    <p>Estado público: {setting.data.section_visible ? "seção habilitada" : "seção desabilitada"}. Rascunhos, revisões pendentes e conteúdo agendado no futuro não aparecem na produção.</p>
    <form method="get" className="flex flex-wrap items-center gap-2">
      <label>Idioma <select className={field} name="lang" defaultValue={language}>{SUPPORTED_LOCALES.map(l=><option key={l} value={l}>{l}</option>)}</select></label>
      <label>Pergunta <select className={field} name="q" defaultValue={selected?.slug ?? ""}>
        <option value="">Selecione ou crie um rascunho</option>
        {rows.map(row => <option key={row.id} value={row.slug}>{row.position}. {ptById.get(row.id)?.question ?? row.slug}</option>)}
      </select></label>
      <button type="submit" className="border px-4 py-2">Abrir</button>
    </form>
    <p>{copyById.size} de {rows.length} textos cadastrados em {language}; {[...copyById.values()].filter(c=>c.status==="published"&&!c.needs_review).length} marcados como publicados no idioma.</p>
    {selected ? <Editor key={`${selected.id}-${language}`} row={selected} copy={copyById.get(selected.id)} language={language} original={ptById.get(selected.id)} /> :
      language==="pt" ? <Editor language="pt" /> : <p>Selecione uma pergunta existente para traduzir.</p>}
    <details className="border p-3"><summary>Categorias e quantidades</summary><ul>{eliteFaqCategories.map(c=><li key={c.id}>{c.label}: {rows.filter(r=>r.category_id===`elite-${c.id}`).length}</li>)}</ul></details>
    <details className="border p-3"><summary>Interações dos últimos 30 dias</summary>
      {stats.error ? <p>Dados indisponíveis.</p> : <ul>{(stats.data ?? []).map((r: {event_kind: string;identifier: string;total:number})=><li key={`${r.event_kind}:${r.identifier}`}>{r.event_kind} {r.identifier}: {r.total}</li>)}</ul>}
      <p>Eventos indicam interação, não adesões nem assinaturas.</p>
    </details>
    <details className="border p-3"><summary>Últimas alterações</summary>
      {history.error ? <p>Histórico indisponível.</p> : <ul>{(history.data ?? []).map(r=><li key={r.id}>{r.created_at} · {r.action} · {r.actor} · {String(r.detail?.slug ?? "")}</li>)}</ul>}
    </details>
  </div>;
}
