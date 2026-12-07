import { notFound } from "next/navigation";
import { addNoteAction, anonymizeCandidateAction, moveApplicationAction } from "../../../../../../src/careers/actions";
import { APPLICATION_STAGES } from "../../../../../../src/careers/catalog";
import { careersDb } from "../../../../../../src/careers/queries";
import { applicationApplicant, recruiterExternalLink } from "../../../../../../src/careers/applicantSnapshot";

export default async function CandidaturaPage({ params }: { params: { id: string } }) {
  const db = careersDb();
  if (!db) notFound();
  const { data: application } = await db.from("careers_applications").select("*").eq("id", params.id).maybeSingle();
  if (!application) notFound();
  const [{ data: candidate }, { data: answers }, { data: history }, { data: notes }, { data: others }] = await Promise.all([
    db.from("careers_candidates").select("*").eq("id", application.candidate_id).maybeSingle(),
    db.from("careers_application_answers").select("*").eq("application_id", application.id),
    db.from("careers_application_history").select("*").eq("application_id", application.id).order("created_at"),
    db.from("careers_candidate_notes").select("*").eq("candidate_id", application.candidate_id).order("created_at", { ascending: false }),
    db.from("careers_applications").select("id, protocol, stage, job_id").eq("candidate_id", application.candidate_id),
  ]);
  const person = applicationApplicant(application.profile_snapshot, candidate);
  const linkedin = recruiterExternalLink(person?.linkedin);
  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <section className="space-y-4">
        <h2 className="font-serif text-3xl text-paper">{person?.full_name}</h2>
        <p className="text-sm text-paper/70">{person?.email} · {person?.phone}</p>
        <p className="text-sm text-paper/70">{person?.residence_country} · {person?.city}</p>
        {linkedin ? <p className="text-sm"><a className="underline" href={linkedin}>{person?.linkedin}</a></p> : null}
        <p className="whitespace-pre-line text-sm text-paper/80">{person?.experience}</p>
        <p className="whitespace-pre-line text-sm text-paper/80">{application.presentation}</p>
        {application.resume_path ? <a className="inline-block text-sm underline" href={`/api/careers/resume?path=${encodeURIComponent(application.resume_path)}`}>Abrir currículo</a> : <p className="text-sm text-paper/50">Sem currículo.</p>}
        <h3 className="pt-4 text-sm font-bold uppercase">Respostas</h3>
        <ul className="space-y-2 text-sm">{(answers ?? []).map((item) => <li key={item.id}>{item.question_id}: {item.answer}</li>)}</ul>
        <h3 className="pt-4 text-sm font-bold uppercase">Candidaturas com o mesmo e-mail informado</h3>
        <ul className="text-sm">{(others ?? []).map((item) => <li key={item.id}>{item.protocol} · {item.stage}</li>)}</ul>
        <h3 className="pt-4 text-sm font-bold uppercase">Movimentações</h3>
        <ul className="text-sm text-paper/70">{(history ?? []).map((item) => <li key={item.id}>{item.from_stage ?? "—"} → {item.to_stage}</li>)}</ul>
      </section>
      <aside className="space-y-4">
        <form action={moveApplicationAction} className="admin-panel space-y-2 p-4">
          <input type="hidden" name="id" value={application.id} />
          <select name="stage" defaultValue={application.stage} className="w-full bg-transparent">
            {APPLICATION_STAGES.map((stage) => <option key={stage} value={stage}>{stage}</option>)}
          </select>
          <button className="rounded bg-[#0f8f56] px-3 py-2 text-xs font-bold uppercase text-white">Mover</button>
        </form>
        <form action={addNoteAction} className="admin-panel space-y-2 p-4">
          <input type="hidden" name="candidate_id" value={application.candidate_id} />
          <input type="hidden" name="application_id" value={application.id} />
          <textarea name="body" required placeholder="Anotação interna" className="min-h-24 w-full bg-transparent text-sm" />
          <input name="rating" placeholder="Avaliação 1-5" className="w-full bg-transparent text-sm" />
          <input name="tags" placeholder="Etiquetas, separadas por vírgula" className="w-full bg-transparent text-sm" />
          <button className="rounded border border-line/25 px-3 py-2 text-xs font-bold uppercase">Salvar nota</button>
        </form>
        <ul className="space-y-2 text-sm">{(notes ?? []).map((note) => <li key={note.id} className="border border-white/10 p-2">{note.body} {note.rating ? `· ${note.rating}` : ""} {(note.tags ?? []).join(", ")}</li>)}</ul>
        <form action={anonymizeCandidateAction}>
          <input type="hidden" name="id" value={application.candidate_id} />
          <button className="text-xs uppercase text-[#ff8d7a]">Anonimizar dados pessoais</button>
        </form>
      </aside>
    </div>
  );
}
