import Link from "next/link";
import { setJobStatusAction } from "../../../../../src/careers/actions";
import { careersDb } from "../../../../../src/careers/queries";
import { JOB_STATUSES } from "../../../../../src/careers/catalog";

export default async function VagasPage() {
  const db = careersDb();
  const { data } = db
    ? await db.from("careers_jobs").select("id, code, slug, status, city, work_mode, featured, publish_at").order("updated_at", { ascending: false })
    : { data: [] };
  const ids = (data ?? []).map((job) => job.id);
  const { data: translations } = db && ids.length
    ? await db.from("careers_job_translations").select("job_id, locale, title").in("job_id", ids)
    : { data: [] };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-3xl text-paper">Vagas</h2>
        <Link href="/admin/recrutamento/vagas/nova" className="rounded bg-[#0f8f56] px-4 py-2 text-sm font-bold text-white">Nova vaga</Link>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase text-paper/50">
            <tr><th className="py-2">Código</th><th>Título</th><th>Status</th><th>Cidade</th><th></th></tr>
          </thead>
          <tbody>
            {(data ?? []).map((job) => {
              const title = (translations ?? []).find((row) => row.job_id === job.id)?.title ?? job.slug;
              return (
                <tr key={job.id} className="border-t border-white/10">
                  <td className="py-3">{job.code}</td>
                  <td>{title}</td>
                  <td>{job.status}</td>
                  <td>{job.city}</td>
                  <td className="space-x-2 text-right">
                    <Link href={`/admin/recrutamento/vagas/${job.id}`} className="underline">Editar</Link>
                    {job.status === "published" ? <a href={`/careers/${job.slug}`} className="underline">Ver</a> : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {(data ?? []).length === 0 ? <p className="mt-4 text-sm text-paper/60">Nenhuma vaga cadastrada.</p> : null}
      </div>
      <p className="text-xs text-paper/40">Status: {JOB_STATUSES.join(", ")}</p>
      <form action={setJobStatusAction} className="hidden" />
    </div>
  );
}
