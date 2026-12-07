import { toggleCountryAction } from "../../../../../src/careers/actions";
import { listCountries } from "../../../../../src/careers/queries";

export default async function PaisesPage(props: { searchParams?: Promise<{ q?: string }> }) {
  const searchParams = await props.searchParams;
  const countries = await listCountries(false);
  const q = (searchParams?.q ?? "").toLowerCase();
  const rows = countries.filter((country) => !q || `${country.iso_code} ${country.name}`.toLowerCase().includes(q));
  return (
    <div className="space-y-4">
      <h2 className="font-serif text-3xl text-paper">Países</h2>
      <form><input name="q" defaultValue={searchParams?.q} placeholder="Buscar" className="rounded border border-line/20 bg-transparent px-3 py-2 text-sm" /></form>
      <div className="max-h-[70vh] overflow-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase text-paper/50"><tr><th>País</th><th>ISO</th><th>Idioma</th><th>Moeda</th><th>Recrutamento</th></tr></thead>
          <tbody>
            {rows.map((country) => (
              <tr key={country.iso_code} className="border-t border-white/10">
                <td className="py-2">{country.flag} {country.name}</td>
                <td>{country.iso_code}</td>
                <td>
                  <form action={toggleCountryAction} className="flex flex-wrap gap-2">
                    <input type="hidden" name="iso_code" value={country.iso_code} />
                    <input name="primary_language" defaultValue={country.primary_language ?? ""} className="w-16 bg-transparent" />
                    <input name="currency" defaultValue={country.currency ?? ""} className="w-16 bg-transparent" />
                    <input name="regional_owner_id" defaultValue={country.regional_owner_id ?? ""} placeholder="responsável" className="w-28 bg-transparent" />
                    <input type="hidden" name="enabled" value={country.recruitment_enabled ? "false" : "true"} />
                    <button className="text-xs uppercase">{country.recruitment_enabled ? "Desativar" : "Ativar"}</button>
                  </form>
                </td>
                <td>{country.currency}</td>
                <td>{country.recruitment_enabled ? "ativo" : "inativo"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
