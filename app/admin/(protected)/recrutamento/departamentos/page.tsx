import { saveDepartmentAction } from "../../../../../src/careers/actions";
import { listDepartments } from "../../../../../src/careers/queries";

export default async function DepartamentosPage() {
  const departments = await listDepartments(false);
  return (
    <div className="space-y-6">
      <h2 className="font-serif text-3xl text-paper">Departamentos</h2>
      <p className="text-sm text-paper/60">Departamentos com vagas não são excluídos. Desative para tirá-los dos filtros.</p>
      <form action={saveDepartmentAction} className="grid gap-2 md:grid-cols-4">
        <input name="slug" placeholder="slug" className="rounded border border-line/20 bg-transparent px-3 py-2 text-sm" required />
        <input name="name" placeholder="Nome em português" className="rounded border border-line/20 bg-transparent px-3 py-2 text-sm" required />
        <input name="name_en" placeholder="Nome em inglês" className="rounded border border-line/20 bg-transparent px-3 py-2 text-sm" />
        <button className="rounded bg-[#0f8f56] text-sm font-bold text-white">Cadastrar</button>
      </form>
      <ul className="space-y-3">
        {departments.map((item) => (
          <li key={item.id}>
            <form action={saveDepartmentAction} className="grid gap-2 border border-white/10 p-3 md:grid-cols-5">
              <input type="hidden" name="id" value={item.id} />
              <input name="slug" defaultValue={item.slug} className="bg-transparent text-sm" />
              <input name="name" defaultValue={item.name} className="bg-transparent text-sm" />
              <input name="name_en" defaultValue={item.labels?.en ?? ""} className="bg-transparent text-sm" />
              <input name="sort_order" defaultValue={item.sort_order} className="bg-transparent text-sm" />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={item.active} /> Ativo</label>
              <button className="text-xs font-bold uppercase">Salvar</button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
