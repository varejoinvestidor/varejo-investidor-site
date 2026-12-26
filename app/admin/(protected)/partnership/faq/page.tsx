import { SUPPORTED_LOCALES } from "../../../../../src/i18n/locales";
import { saveFaq } from "../../../../../src/partners/adminActions";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";

export default async function FaqAdminPage() {
  const db = createPublisherServiceClient();
  const rows = db ? (await db.from("partners_faq").select("language, question, status").order("position").limit(80)).data ?? [] : [];
  return (
    <div className="space-y-6">
      <h2 className="font-serif text-3xl">Perguntas frequentes</h2>
      <p className="text-sm text-paper/60">Sem perguntas publicadas neste idioma, a página usa o conjunto institucional do código. No português, perguntas publicadas após 26/12/2026 são acrescentadas à nova base, ou substituem uma pergunta com o mesmo enunciado. As antigas permanecem guardadas para revisão. Nos demais idiomas, as publicadas substituem a base.</p>
      <form action={saveFaq} className="grid max-w-2xl gap-2">
        <select name="language" className="border border-white/15 bg-transparent px-3 py-2">
          {SUPPORTED_LOCALES.map((locale) => <option key={locale} value={locale}>{locale}</option>)}
        </select>
        <input name="question" required className="border border-white/15 bg-transparent px-3 py-2" placeholder="Pergunta" />
        <textarea name="answer" required className="border border-white/15 bg-transparent px-3 py-2" placeholder="Resposta" />
        <input name="position" type="number" defaultValue={0} className="border border-white/15 bg-transparent px-3 py-2" />
        <div className="flex gap-2">
          <button name="status" value="draft" className="border border-white/20 px-4 py-2 text-sm">Rascunho</button>
          <button name="status" value="published" className="bg-white px-4 py-2 text-sm font-bold text-black">Publicar</button>
        </div>
      </form>
      <ul className="text-sm">{rows.map((row) => <li key={`${row.language}-${row.question}`}>{row.language} · {row.status} · {row.question}</li>)}</ul>
    </div>
  );
}
