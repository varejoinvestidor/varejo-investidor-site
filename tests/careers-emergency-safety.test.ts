import assert from "node:assert/strict";
import { isPrivateIncomingResumePath, submitApplication, submitTalent } from "../src/careers/applyService";

type Row = Record<string, unknown>;
type Db = NonNullable<Parameters<typeof submitApplication>[1]>;
const path = "incoming/8bc9cd13-d540-4567-87f5-dde01374b992-curriculo.pdf";
const finalized = "resumes/job-id/example.pdf";
const source = new Blob(["%PDF-1.7\nfixture"]);
const candidate = { id: "candidate-1", email: "candidata@example.test", full_name: "Nome anterior", phone: "original", anonymized_at: null };
const job = { id: "job-id", slug: "vaga", code: "V-1", status: "published", required_fields: ["full_name", "email", "privacy", "resume"] };

function fixture(existing = false, duplicate = false) {
  const tables: Record<string, Row[]> = {
    careers_jobs: [job],
    careers_candidates: existing ? [{ ...candidate }] : [],
    careers_applications: duplicate ? [{ id: "old-app", candidate_id: candidate.id, job_id: job.id, resume_path: finalized }] : [],
    careers_application_history: [],
    careers_application_answers: [],
    careers_talent_pool: [],
  };
  const objects: Map<string, Blob> = new Map([[path, source], [finalized, source]]);
  const downloads: string[] = [];
  const removals: string[] = [];
  let refusal = false;
  const db = {
    storage: {
      from: () => ({
        async download(key: string) {
          downloads.push(key);
          const data = objects.get(key);
          return { data, error: data ? null : { code: "missing" } };
        },
        async upload(key: string, bytes: Uint8Array, options: { contentType: string; upsert: boolean }) {
          assert.equal(options.contentType, "application/pdf");
          assert.equal(options.upsert, false);
          objects.set(key, new Blob([Buffer.from(bytes)]));
          return { error: null };
        },
        async remove(keys: string[]) {
          for (const key of keys) { removals.push(key); objects.delete(key); }
          return { error: null };
        },
      }),
    },
    from(table: string) {
      const checks: ((r: Row) => boolean)[] = [];
      let pending: Row | undefined;
      async function run(single = false) {
        if (pending) {
          if (table === "careers_applications" && refusal) return { data: null, error: { code: "23514" } };
          const value = { id: `${table}-${tables[table].length}`, ...pending };
          tables[table].push(value);
          return { data: single ? value : [value], error: null };
        }
        const matches = tables[table].filter((r) => checks.every((check) => check(r)));
        return { data: single ? matches[0] ?? null : matches, error: null };
      }
      const q = {
        select: () => q,
        eq(key: string, value: unknown) { checks.push((r) => r[key] === value); return q; },
        is(key: string, value: unknown) { checks.push((r) => (r[key] ?? null) === value); return q; },
        insert(value: Row) { pending = value; return q; },
        update() { throw Error("Public repositories must never update an existing profile"); },
        single: () => run(true),
        maybeSingle: () => run(true),
        then: (resolve: (result: unknown) => unknown, reject: (error: unknown) => unknown) => run().then(resolve, reject),
      };
      return q;
    },
  };
  return { db: db as unknown as Db, tables, downloads, removals, objects, refuse: () => { refusal = true; } };
}

async function main() {
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  delete process.env.RESEND_API_KEY;
  const input = {
    jobSlug: job.slug, locale: "pt", fullName: "Nome informado", email: candidate.email, phone: "novo", residenceCountry: "BR",
    city: "Cidade", linkedin: "", portfolio: "", languages: [], experience: "", salary: "", salaryCurrency: "", availability: "",
    presentation: "Apresentação", privacy: true, resumePath: path, resumeName: "arquivo.pdf", answers: [], honeypot: "",
  };
  assert.equal(isPrivateIncomingResumePath(path), true);
  assert.equal(isPrivateIncomingResumePath(path.replace("curriculo", "a".repeat(76))), true);
  assert.equal(isPrivateIncomingResumePath(path.replace("curriculo", "a".repeat(77))), false);
  assert.equal(isPrivateIncomingResumePath(finalized), false);
  assert.equal(isPrivateIncomingResumePath(path.replace("curriculo", "diretorio/arquivo")), false);
  const old = fixture(true, true);
  assert.deepEqual(await submitApplication(input, old.db), { error: "duplicate" });
  assert.deepEqual(old.tables.careers_candidates, [candidate]);
  assert.deepEqual(old.downloads, []);
  assert.deepEqual(old.removals, []);

  const found = fixture(true);
  assert.deepEqual(await submitApplication({ ...input, resumePath: finalized }, found.db), { error: "file" });
  assert.deepEqual(found.downloads, []);
  assert.equal(found.objects.has(finalized), true);
  assert.equal("ok" in await submitApplication(input, found.db), true);
  assert.deepEqual(found.tables.careers_candidates, [candidate]);
  assert.equal(found.tables.careers_applications[0].presentation, input.presentation);

  const fresh = fixture();
  assert.equal("ok" in await submitApplication(input, fresh.db), true);
  assert.equal(fresh.tables.careers_candidates[0].full_name, input.fullName);
  assert.equal(fresh.objects.has(path), false);
  assert.equal(fresh.objects.has(String(fresh.tables.careers_applications[0].resume_path)), true);
  const failed = fixture(true);
  failed.refuse();
  assert.deepEqual(await submitApplication(input, failed.db), { error: "generic" });
  assert.equal(failed.objects.has(path), true);
  assert.equal(failed.objects.has(finalized), true);

  const talent = fixture();
  const interest = { ...input, talentConsent: true, bio: "", countries: [], departments: [], modes: [] };
  assert.deepEqual(await submitTalent({ ...interest, resumePath: finalized }, talent.db), { error: "file" });
  assert.deepEqual(talent.downloads, []);
  assert.deepEqual(await submitTalent(interest, talent.db), { ok: true });
  assert.equal(talent.tables.careers_talent_pool.length, 1);
}

void main().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
