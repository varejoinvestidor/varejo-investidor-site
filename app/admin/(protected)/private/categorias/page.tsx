import { requireStaffPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";
import { savePrivateFaqCategory } from "../../../../../src/private/faq/adminActions";

export default async function PrivateCategoriesPage() {
  await requireStaffPage();
  const db = createPublisherServiceClient();
  const categories = db ? (await db.from("institutional_faq_categories").select("id, icon, position, active").eq("product", "private").order("position")).data ?? [] : [];
  const names = db ? (await db.from("institutional_faq_category_translations").select("category_id, language, name").eq("language", "pt")).data ?? [] : [];
  const counts = db ? (await db.from("institutional_faq_questions").select("category_id").eq("product", "private")).data ?? [] : [];
  const byId = new Map(names.map((row) => [row.category_id, row.name]));
  return (
    <div className="space-y-6">
      <h2 className="font-serif text-3xl">Categorias do Private</h2>
      <p className="text-sm text-paper/60">Categorias com perguntas vinculadas não são excluídas. Elas podem ser desativadas.</p>
      {categories.map((category) => (
        <form key={category.id} action={savePrivateFaqCategory} className="grid max-w-xl gap-2 border border-white/10 p-4">
          <input type="hidden" name="id" value={category.id} />
          <p className="text-xs uppercase tracking-[0.14em]">{category.icon} · {counts.filter((row) => row.category_id === category.id).length} perguntas</p>
          <input name="language" defaultValue="pt" className="border border-white/15 bg-transparent px-3 py-2" />
          <input name="name" required defaultValue={byId.get(category.id) ?? category.id} className="border border-white/15 bg-transparent px-3 py-2" />
          <input name="description" className="border border-white/15 bg-transparent px-3 py-2" placeholder="Descrição" />
          <label className="text-sm"><input type="checkbox" name="active" defaultChecked={category.active} /> Ativa</label>
          <button className="w-fit bg-white px-4 py-2 text-sm font-bold text-black">Salvar</button>
        </form>
      ))}
    </div>
  );
}
