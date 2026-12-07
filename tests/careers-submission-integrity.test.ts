import assert from "node:assert/strict";
import { createResumeSlot, submitApplication, submitTalent } from "../src/careers/applyService";
import { applicationApplicant, recruiterCsvCell, recruiterExternalLink } from "../src/careers/applicantSnapshot";
import { issueResumeBinding, resumeIntent, verifyResumeBinding } from "../src/careers/resumeBinding";

type Row = Record<string, unknown>;
type Db = NonNullable<Parameters<typeof submitApplication>[1]>;
const secret = "deterministic-key-for-unit-tests";
const email = "candidata@example.test";
const job = { id: "job-row-id", slug: "vaga-teste", status: "published", code: "V-1", close_at: null, publish_at: null, required_fields: ["full_name", "email", "privacy", "resume"] };
const original = { id: "candidate-row-id", email, full_name: "Nome anterior", phone: "original", anonymized_at: null };
const pdf = new Blob(["%PDF-1.7\nfixture"]);

function mockDb(existing: Row[] = []) {
  const tables: Record<string, Row[]> = {
    careers_jobs: [job],
    careers_candidates: existing.map((row) => ({ ...row })),
    careers_applications: [],
    careers_application_answers: [],
    careers_application_history: [],
    careers_talent_pool: [],
  };
  const objects = new Map<string, Blob>();
  const downloads: string[] = [];
  const uploads: { path: string; mime: string }[] = [];
  const issued: string[] = [];
  const storage = {
    from() {
      return {
        async createSignedUploadUrl(path: string, opts: { upsert: boolean }) {
          assert.equal(opts.upsert, false);
          issued.push(path);
          return { data: { signedUrl: "https://storage.example.test/slot" }, error: null };
        },
        async download(path: string) {
          downloads.push(path);
          const data = objects.get(path);
          return { data, error: data ? null : { code: "missing" } };
        },
        async upload(path: string, bytes: Uint8Array, opts: { contentType: string; upsert: boolean }) {
          assert.equal(opts.upsert, false);
          if (objects.has(path)) return { error: { code: "exists" } };
          uploads.push({ path, mime: opts.contentType });
          objects.set(path, new Blob([Buffer.from(bytes)]));
          return { error: null };
        },
        async remove(paths: string[]) {
          for (const path of paths) objects.delete(path);
          return { error: null };
        },
      };
    },
  };
  const db = {
    storage,
    from(table: string) {
      const data = tables[table];
      const predicates: ((r: Row) => boolean)[] = [];
      let pending: Row[] | null = null;
      async function execute(single = false) {
        if (pending) {
          const added = pending.map((row, i) => ({ id: `${table}-${data.length + i}`, ...row }));
          data.push(...added);
          return { data: single ? added[0] : added, error: null };
        }
        const read = data.filter((r) => predicates.every((f) => f(r)));
        return { data: single ? read[0] ?? null : read, error: null };
      }
      const builder = {
        select() { return builder; },
        eq(key: string, value: unknown) { predicates.push((r) => r[key] === value); return builder; },
        is(key: string, value: unknown) { predicates.push((r) => (r[key] ?? null) === value); return builder; },
        insert(value: Row | Row[]) { pending = Array.isArray(value) ? value : [value]; return builder; },
        update() { throw new Error("Public flow must never update an existing row"); },
        single: () => execute(true),
        maybeSingle: () => execute(true),
        then: (resolve: (value: unknown) => unknown, reject: (error: unknown) => unknown) => execute().then(resolve, reject),
      };
      return builder;
    },
  };
  return { db: db as unknown as Db, tables, objects, downloads, uploads, issued };
}

async function run() {
  process.env.CAREERS_RESUME_BINDING_SECRET = secret;
  delete process.env.RESEND_API_KEY;
  delete process.env.VERCEL_URL;
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  const appIntent = resumeIntent("application", " CANDIDATA@example.test ", job.slug)!;
  assert.equal(appIntent.email, email);
  const boundJob = resumeIntent("application", email, job.id)!;
  const now = 1_800_000_000_000;
  const token = issueResumeBinding("arquivo.PDF", boundJob, secret, now)!;
  assert.equal(verifyResumeBinding(token.path, token.binding, boundJob, secret, now)?.mime, "application/pdf");
  assert.equal(verifyResumeBinding(token.path, token.binding, boundJob, secret, now + 30 * 60_000), null);
  assert.equal(verifyResumeBinding(token.path, token.binding, appIntent, secret, now), null);
  assert.equal(verifyResumeBinding(token.path, token.binding, boundJob, "distinct-test-key", now), null);
  assert.equal(verifyResumeBinding(token.path, token.binding, resumeIntent("talent", email)!, secret, now), null);
  assert.equal(verifyResumeBinding(token.path, token.binding, resumeIntent("application", "outra@example.test", job.id)!, secret, now), null);
  assert.equal(verifyResumeBinding(token.path.replace("incoming/", "resumes/"), token.binding, boundJob, secret, now), null);

  const ctx = mockDb([original]);
  const slot = await createResumeSlot("arquivo.PDF", appIntent, ctx.db);
  assert.equal("error" in slot, false);
  if ("error" in slot) throw new Error(String(slot.error));
  assert.equal(ctx.issued[0], slot.path);
  assert.equal(slot.uploadMime, "application/pdf");
  assert.equal(slot.path.includes("arquivo"), false);
  ctx.objects.set(slot.path, pdf);
  const input = {
    jobSlug: job.slug, locale: "pt", fullName: "Nome nesta candidatura", email, phone: "novo", residenceCountry: "BR",
    city: "Cidade", linkedin: "https://www.linkedin.com/in/example", portfolio: "", languages: [],
    experience: "Experiência enviada", salary: "", salaryCurrency: "", availability: "", presentation: "Apresentação",
    privacy: true, resumePath: slot.path, resumeBinding: slot.binding, answers: [], honeypot: "",
  };
  assert.equal("ok" in (await submitApplication(input, ctx.db)), true);
  assert.deepEqual(ctx.tables.careers_candidates, [original]);
  const app = ctx.tables.careers_applications[0];
  assert.equal(app.candidate_id, original.id);
  assert.equal(applicationApplicant(app.profile_snapshot, original)?.full_name, input.fullName);
  assert.equal(applicationApplicant(null, original)?.full_name, original.full_name);
  assert.equal(applicationApplicant(app.profile_snapshot, { ...original, anonymized_at: "now" })?.email, "");
  assert.equal(ctx.uploads[0].mime, "application/pdf");
  assert.equal(ctx.objects.has(String(app.resume_path)), true);
  assert.equal(ctx.objects.has(slot.path), false);
  assert.deepEqual(await submitApplication(input, ctx.db), { error: "duplicate" });
  assert.equal(ctx.tables.careers_applications.length, 1);

  const fresh = mockDb();
  fresh.objects.set(slot.path, pdf);
  assert.deepEqual(await submitApplication({ ...input, resumeBinding: "" }, fresh.db), { error: "file" });
  assert.equal(fresh.downloads.length, 0);
  assert.equal(fresh.tables.careers_candidates.length, 0);
  assert.equal("ok" in (await submitApplication(input, fresh.db)), true);
  assert.equal(fresh.tables.careers_candidates.length, 1);

  const talentIntent = resumeIntent("talent", email)!;
  const talentSlot = await createResumeSlot("arquivo.pdf", talentIntent, ctx.db);
  if ("error" in talentSlot) throw new Error(String(talentSlot.error));
  ctx.objects.set(talentSlot.path, pdf);
  const talent = {
    ...input, resumePath: talentSlot.path, resumeBinding: talentSlot.binding, privacy: true, talentConsent: true,
    bio: "", countries: [], departments: [], modes: [],
  };
  // Both requests can read the staged object, but storage permits only one final object.
  const concurrent = await Promise.all([submitTalent(talent, ctx.db), submitTalent(talent, ctx.db)]);
  assert.equal(concurrent.filter((result) => "ok" in result).length, 1);
  assert.equal(ctx.tables.careers_talent_pool.length, 1);
  assert.equal(recruiterCsvCell("Vinicius, Silva"), '"Vinicius, Silva"');
  assert.equal(recruiterCsvCell("  +1"), '"\'  +1"');
  assert.equal(recruiterExternalLink("file:///example"), null);
  assert.equal(recruiterExternalLink("https://www.linkedin.com/in/example"), input.linkedin);
}

void run().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
