import { careersDb } from "../../../../../src/careers/queries";

export default async function TalentosPage() {
  const db = careersDb();
  const { data } = db ? await db.from("careers_talent_pool").select("id, full_name, email, residence_country, interests_departments, interests_countries, created_at, resume_path").order("created_at", { ascending: false }).limit(200) : { data: [] };
  return (
    <div className="space-y-4">
      <h2 className="font-serif text-3xl text-paper">Banco de talentos</h2>
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase text-paper/50"><tr><th>Nome</th><th>E-mail</th><th>País</th><th>Interesses</th><th>Currículo</th></tr></thead>
        <tbody>
          {(data ?? []).map((row) => (
            <tr key={row.id} className="border-t border-white/10">
              <td className="py-2">{row.full_name}</td>
              <td>{row.email}</td>
              <td>{row.residence_country}</td>
              <td>{(row.interests_departments ?? []).join(", ")}</td>
              <td>{row.resume_path ? <a className="underline" href={`/api/careers/resume?path=${encodeURIComponent(row.resume_path)}`}>Abrir</a> : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {(data ?? []).length === 0 ? <p className="text-sm text-paper/60">Nenhum talento cadastrado.</p> : null}
    </div>
  );
}
