import { JobForm } from "../../../../../../src/careers/JobForm";
import { listCountries, listDepartments } from "../../../../../../src/careers/queries";

export default async function NovaVagaPage() {
  const [departments, countries] = await Promise.all([listDepartments(false), listCountries(false)]);
  return (
    <div className="space-y-4">
      <h2 className="font-serif text-3xl text-paper">Nova vaga</h2>
      <JobForm departments={departments} countries={countries} selectedCountries={[]} />
    </div>
  );
}
