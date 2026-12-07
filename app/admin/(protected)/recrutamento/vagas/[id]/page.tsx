import { notFound } from "next/navigation";
import { JobForm } from "../../../../../../src/careers/JobForm";
import { careersDb, listCountries, listDepartments } from "../../../../../../src/careers/queries";
import type { CareerJob, CareerTranslation } from "../../../../../../src/careers/types";

export default async function EditarVagaPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const db = careersDb();
  if (!db) notFound();
  const { data: job } = await db.from("careers_jobs").select("*").eq("id", params.id).maybeSingle();
  if (!job) notFound();
  const [{ data: translations }, { data: links }, departments, countries] = await Promise.all([
    db.from("careers_job_translations").select("*").eq("job_id", params.id),
    db.from("careers_job_countries").select("iso_code").eq("job_id", params.id),
    listDepartments(false),
    listCountries(false),
  ]);
  const translation = ((translations ?? []) as CareerTranslation[]).find((item) => item.locale === job.original_locale) ?? (translations ?? [])[0];
  return (
    <div className="space-y-4">
      <h2 className="font-serif text-3xl text-paper">Editar vaga</h2>
      <p className="text-sm text-paper/60">Para outro idioma, altere o campo de idioma e salve de novo. A descrição anterior permanece.</p>
      <JobForm
        job={job as CareerJob}
        translation={translation as CareerTranslation | undefined}
        departments={departments}
        countries={countries}
        selectedCountries={(links ?? []).map((row) => row.iso_code as string)}
      />
    </div>
  );
}
