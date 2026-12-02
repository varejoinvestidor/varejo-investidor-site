import { requireStaffPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";

export default async function SelectCategoriesPage() {
  await requireStaffPage();
  const db = createPublisherServiceClient();
  const categories = db ? (await db.from("institutional_faq_categories").select("id, position, active").eq("product", "select").order("position")).data ?? [] : [];
  const questions = db ? (await db.from("institutional_faq_questions").select("category_id").eq("product", "select")).data ?? [] : [];
  return (
    <div className="space-y-4">
      <h2 className="font-serif text-3xl">Categorias do Select</h2>
      <p className="text-sm text-paper/60">Categorias com perguntas vinculadas não são excluídas.</p>
      <ul className="space-y-2 text-sm">
        {categories.map((category) => <li key={category.id} className="border border-white/10 px-3 py-2">{category.position}. {category.id} · {questions.filter((row) => row.category_id === category.id).length} perguntas · {category.active ? "ativa" : "inativa"}</li>)}
      </ul>
    </div>
  );
}
