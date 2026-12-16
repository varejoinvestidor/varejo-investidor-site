import { duplicateJobAction, saveJobAction, setJobStatusAction } from "./actions";
import { DEFAULT_REQUIRED_FIELDS, EMPLOYMENT_TYPES, JOB_STATUSES, SENIORITY_LEVELS, WORK_MODES } from "./catalog";
import type { CareerCountry, CareerDepartment, CareerJob, CareerTranslation } from "./types";

const field = "w-full rounded border border-line/20 bg-transparent px-3 py-2 text-sm";

export function JobForm({
  job,
  translation,
  departments,
  countries,
  selectedCountries,
}: {
  job?: CareerJob | null;
  translation?: CareerTranslation | null;
  departments: CareerDepartment[];
  countries: CareerCountry[];
  selectedCountries: string[];
}) {
  return (
    <div className="space-y-6">
      <form action={saveJobAction} className="grid gap-3">
        {job ? <input type="hidden" name="id" value={job.id} /> : null}
        <div className="grid gap-3 md:grid-cols-2">
          <input name="code" defaultValue={job?.code} placeholder="Código" className={field} />
          <input name="slug" defaultValue={job?.slug} placeholder="Slug" className={field} />
          <input name="locale" defaultValue={translation?.locale ?? job?.original_locale ?? "pt"} placeholder="Idioma desta descrição" className={field} />
          <select name="status" defaultValue={job?.status ?? "draft"} className={field}>
            {JOB_STATUSES.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
          <input required name="title" defaultValue={translation?.title} placeholder="Título" className={field} />
          <input name="city" defaultValue={job?.city ?? ""} placeholder="Cidade" className={field} />
          <select name="department_id" defaultValue={job?.department_id ?? ""} className={field}>
            <option value="">Departamento</option>
            {departments.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
          <select name="work_mode" defaultValue={job?.work_mode ?? "remote"} className={field}>
            {WORK_MODES.map((mode) => <option key={mode} value={mode}>{mode}</option>)}
          </select>
          <select name="employment_type" defaultValue={job?.employment_type ?? "full_time"} className={field}>
            {EMPLOYMENT_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
          <select name="seniority" defaultValue={job?.seniority ?? "mid"} className={field}>
            {SENIORITY_LEVELS.map((level) => <option key={level} value={level}>{level}</option>)}
          </select>
          <input type="datetime-local" name="publish_at" defaultValue={job?.publish_at?.slice(0, 16)} className={field} />
          <input type="datetime-local" name="close_at" defaultValue={job?.close_at?.slice(0, 16)} className={field} />
          <input name="salary_min" defaultValue={job?.salary_min ?? ""} placeholder="Salário mínimo" className={field} />
          <input name="salary_max" defaultValue={job?.salary_max ?? ""} placeholder="Salário máximo" className={field} />
          <input name="salary_currency" defaultValue={job?.salary_currency ?? ""} placeholder="Moeda" className={field} />
          <input name="owner_id" defaultValue={job?.owner_id ?? ""} placeholder="Responsável (user id)" className={field} />
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={job?.featured} /> Destacar</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="salary_visible" defaultChecked={job?.salary_visible} /> Exibir faixa salarial</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="scope" value="global" defaultChecked={job?.scope === "global"} /> Publicação global</label>
        <textarea name="summary" defaultValue={translation?.summary} placeholder="Resumo" className={`${field} min-h-20`} />
        <textarea name="about" defaultValue={translation?.about} placeholder="Sobre a oportunidade" className={`${field} min-h-24`} />
        <textarea name="responsibilities" defaultValue={translation?.responsibilities} placeholder="Responsabilidades" className={`${field} min-h-24`} />
        <textarea name="requirements" defaultValue={translation?.requirements} placeholder="Requisitos obrigatórios" className={`${field} min-h-24`} />
        <textarea name="nice_to_have" defaultValue={translation?.nice_to_have} placeholder="Requisitos desejáveis" className={`${field} min-h-20`} />
        <textarea name="benefits" defaultValue={translation?.benefits} placeholder="Benefícios" className={`${field} min-h-20`} />
        <textarea name="steps" defaultValue={(job?.process_steps ?? []).join("\n")} placeholder="Etapas, uma por linha" className={`${field} min-h-24`} />
        <textarea name="questions" defaultValue={(job?.custom_questions ?? []).map((item) => `${item.labels.pt || item.labels.en || ""}${item.required ? "|required" : ""}`).join("\n")} placeholder="Perguntas: texto ou texto|required" className={`${field} min-h-24`} />
        <input name="languages" defaultValue={(job?.languages ?? []).join(", ")} placeholder="Idiomas exigidos, separados por vírgula" className={field} />
        <fieldset className="border border-line/15 p-3">
          <legend className="px-1 text-xs uppercase">Campos obrigatórios</legend>
          <div className="mt-2 grid gap-1 sm:grid-cols-2">
            {["full_name", "email", "phone", "residence_country", "city", "languages", "experience", "availability", "presentation", "resume", "privacy", "linkedin", "portfolio", "salary"].map((key) => (
              <label key={key} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="required_fields" value={key} defaultChecked={(job?.required_fields ?? [...DEFAULT_REQUIRED_FIELDS]).includes(key)} />
                {key}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="max-h-64 overflow-auto border border-line/15 p-3">
          <legend className="px-1 text-xs uppercase">Países</legend>
          {countries.map((country) => (
            <label key={country.iso_code} className="mt-1 flex items-center gap-2 text-sm">
              <input type="checkbox" name="countries" value={country.iso_code} defaultChecked={selectedCountries.includes(country.iso_code)} />
              {country.flag} {country.name}
            </label>
          ))}
        </fieldset>
        <button className="min-h-11 rounded bg-[#0f8f56] text-sm font-bold text-white">Salvar</button>
      </form>
      {job ? (
        <div className="flex flex-wrap gap-2">
          <form action={duplicateJobAction}>
            <input type="hidden" name="id" value={job.id} />
            <button className="rounded border border-line/25 px-3 py-2 text-xs font-bold uppercase">Duplicar</button>
          </form>
          {JOB_STATUSES.map((status) => (
            <form key={status} action={setJobStatusAction}>
              <input type="hidden" name="id" value={job.id} />
              <input type="hidden" name="status" value={status} />
              <button className="rounded border border-line/25 px-3 py-2 text-xs uppercase">{status}</button>
            </form>
          ))}
          {job.status === "published" ? (
            <a className="rounded border border-line/25 px-3 py-2 text-xs uppercase" href={`/careers/${job.slug}`}>Página pública</a>
          ) : (
            <p className="text-xs text-paper/50">A prévia pública fica disponível depois da publicação. O formulário acima é a revisão antes de publicar.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
