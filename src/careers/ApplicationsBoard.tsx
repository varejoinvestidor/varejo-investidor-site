"use client";

import { APPLICATION_STAGES } from "./catalog";
import { moveApplicationAction } from "./actions";

export function ApplicationsBoard({
  rows,
}: {
  rows: { id: string; protocol: string; stage: string; name: string; job: string }[];
}) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-4">
      {APPLICATION_STAGES.map((stage) => (
        <section key={stage} className="min-w-[220px] flex-1 border border-white/10 p-2">
          <h3 className="px-1 text-xs font-bold uppercase text-paper/60">{stage}</h3>
          <div className="mt-2 space-y-2">
            {rows.filter((row) => row.stage === stage).map((row) => (
              <article key={row.id} className="border border-white/10 p-2 text-sm">
                <a href={`/admin/recrutamento/candidaturas/${row.id}`} className="font-medium underline">{row.name}</a>
                <p className="text-xs text-paper/55">{row.job}</p>
                <p className="text-xs text-paper/40">{row.protocol}</p>
                <form action={moveApplicationAction} className="mt-2">
                  <input type="hidden" name="id" value={row.id} />
                  <select name="stage" defaultValue={row.stage} className="w-full bg-transparent text-xs" onChange={(event) => event.currentTarget.form?.requestSubmit()}>
                    {APPLICATION_STAGES.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </form>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
