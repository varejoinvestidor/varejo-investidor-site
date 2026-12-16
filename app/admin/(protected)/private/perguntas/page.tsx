import { requireStaffPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";
import { savePrivateFaqQuestion } from "../../../../../src/private/faq/adminActions";
import { PRIVATE_FAQ_CATEGORIES } from "../../../../../src/private/faq/catalog";

const STATUSES = ["draft", "editorial_review", "legal_review", "approved", "published", "disabled", "archived"];

export default async function PrivateQuestionsPage() {
  await requireStaffPage();
  const db = createPublisherServiceClient();
  const questions = db
    ? (await db.from("institutional_faq_questions").select("id, slug, category_id, position, priority, status, editorial_status, sensitive").eq("product", "private").order("position")).data ?? []
    : [];
  const translations = db
    ? (await db.from("institutional_faq_question_translations").select("question_id, language, question, answer").eq("language", "pt")).data ?? []
    : [];
  const byId = new Map(translations.map((row) => [row.question_id, row]));
  return (
    <div className="space-y-8">
      <h2 className="font-serif text-3xl">Perguntas do Private</h2>
      <p className="text-sm text-paper/60">Respostas com no máximo 600 caracteres, incluindo espaços. Alterar o português marca as outras traduções para revisão, sem substituí-las.</p>
      {questions.map((row) => {
        const text = byId.get(row.id);
        return (
          <form key={row.id} action={savePrivateFaqQuestion} className="grid max-w-3xl gap-2 border border-white/10 p-4">
            <input type="hidden" name="id" value={row.id} />
            <input type="hidden" name="language" value="pt" />
            <p className="text-xs uppercase tracking-[0.14em] text-paper/50">{row.position}. {row.slug} {row.sensitive ? "· revisão jurídica" : ""}</p>
            <select name="category" defaultValue={row.category_id} className="border border-white/15 bg-transparent px-3 py-2">
              {PRIVATE_FAQ_CATEGORIES.map((category) => <option key={category.id} value={category.id}>{category.id}</option>)}
            </select>
            <input name="question" required defaultValue={text?.question ?? ""} className="border border-white/15 bg-transparent px-3 py-2" />
            <textarea name="answer" required maxLength={600} defaultValue={text?.answer ?? ""} rows={5} className="border border-white/15 bg-transparent px-3 py-2" />
            <input name="keywords" className="border border-white/15 bg-transparent px-3 py-2" placeholder="Palavras-chave" />
            <input name="publish_at" type="datetime-local" className="border border-white/15 bg-transparent px-3 py-2" />
            <label className="text-sm"><input type="checkbox" name="priority" defaultChecked={row.priority} /> Prioritária</label>
            <select name="status" defaultValue={row.status} className="border border-white/15 bg-transparent px-3 py-2">
              {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
            <select name="editorial_status" defaultValue={row.editorial_status} className="border border-white/15 bg-transparent px-3 py-2">
              {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
            <button className="w-fit bg-white px-4 py-2 text-sm font-bold text-black">Salvar</button>
          </form>
        );
      })}
    </div>
  );
}
