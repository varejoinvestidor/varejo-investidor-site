import { RESUME_BUCKET } from "./catalog";
import { careersDb, getSettings } from "./queries";
import { acceptsApplications, isEmail, makeProtocol, validateResume } from "./logic";
import { issueResumeBinding, normalizeEmail, resumeIntent, resumeMime, verifyResumeBinding, type ResumeIntent } from "./resumeBinding";
import type { CareerJob } from "./types";

const buckets = new Map<string, { count: number; reset: number }>();

export function rateLimit(ip: string, limit = 6) {
  const now = Date.now();
  const row = buckets.get(ip);
  if (!row || now > row.reset) {
    buckets.set(ip, { count: 1, reset: now + 60_000 });
    return true;
  }
  if (row.count >= limit) return false;
  row.count += 1;
  return true;
}

export function resetRateLimitForTests() {
  buckets.clear();
}

async function notify(to: string | null, subject: string, text: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.CAREERS_FROM_EMAIL;
  if (!key || !from || !to) return false;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, text }),
  }).catch(() => null);
  return response?.ok ?? false;
}

function resumeSecret() {
  // Domain-separated signatures; fall back to the service key already required by this feature.
  return process.env.CAREERS_RESUME_BINDING_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
}

export async function createResumeSlot(filename: string, intent: ResumeIntent, db = careersDb()) {
  if (!db) return { error: "unavailable" as const };
  let boundIntent = intent;
  if (intent.purpose === "application") {
    const { data: job, error } = await db.from("careers_jobs")
      .select("id, status, close_at, publish_at").eq("slug", intent.jobSlug).maybeSingle();
    if (error) return { error: "unavailable" as const };
    if (!job || !acceptsApplications(job.status, job.close_at, job.publish_at)) return { error: "closed" as const };
    boundIntent = { ...intent, jobSlug: job.id };
  }
  const slot = issueResumeBinding(filename, boundIntent, resumeSecret());
  if (!slot) return { error: "unavailable" as const };
  const { data, error } = await db.storage.from(RESUME_BUCKET).createSignedUploadUrl(slot.path, { upsert: false });
  if (error || !data) return { error: "upload" as const };
  return { ...slot, signedUrl: data.signedUrl, uploadMime: resumeMime(slot.path) };
}

type Db = NonNullable<ReturnType<typeof careersDb>>;

async function retainResume(db: Db, path: string, binding: string, intent: ResumeIntent, destination: string) {
  const verified = verifyResumeBinding(path, binding, intent, resumeSecret());
  if (!verified) return { error: "file" as const };
  const storage = db.storage.from(RESUME_BUCKET);
  const { data, error } = await storage.download(path);
  if (error || !data) return { error: "file" as const };
  if (data.size > 10 * 1024 * 1024) return { error: "size" as const };
  const bytes = new Uint8Array(await data.arrayBuffer());
  const invalid = validateResume(bytes, `resume.${verified.ext}`);
  if (invalid) return { error: invalid };
  // All calls for a slot resolve to one destination and storage must atomically reject overwrites.
  const storedPath = `${destination}/${verified.id}.${verified.ext}`;
  const moved = await storage.upload(storedPath, bytes, { contentType: verified.mime, upsert: false });
  if (moved.error) return { error: "file" as const };
  return { storedPath };
}

type ApplyInput = {
  jobSlug: string;
  locale: string;
  fullName: string;
  email: string;
  phone: string;
  residenceCountry: string;
  city: string;
  linkedin: string;
  portfolio: string;
  languages: { language: string; level: string }[];
  experience: string;
  salary: string;
  salaryCurrency: string;
  availability: string;
  presentation: string;
  privacy: boolean;
  resumePath: string;
  resumeBinding: string;
  answers: { questionId: string; answer: string }[];
  honeypot: string;
};

export async function submitApplication(input: ApplyInput, db = careersDb()) {
  if (input.honeypot) return { ok: true as const, protocol: "VI-IGNORED" };
  if (!db) return { error: "unavailable" as const };
  const { data: jobRow } = await db.from("careers_jobs").select("*").eq("slug", input.jobSlug).maybeSingle();
  const job = jobRow as CareerJob | null;
  if (!job || !acceptsApplications(job.status, job.close_at, job.publish_at)) return { error: "closed" as const };
  const required = new Set(job.required_fields?.length ? job.required_fields : ["full_name", "email", "phone", "privacy", "resume"]);
  if (required.has("full_name") && !input.fullName) return { error: "required" as const };
  if (!isEmail(input.email)) return { error: "email" as const };
  if (required.has("phone") && !input.phone) return { error: "required" as const };
  if (required.has("residence_country") && !input.residenceCountry) return { error: "required" as const };
  if (required.has("city") && !input.city) return { error: "required" as const };
  if (required.has("experience") && !input.experience) return { error: "required" as const };
  if (required.has("availability") && !input.availability) return { error: "required" as const };
  if (required.has("presentation") && !input.presentation) return { error: "required" as const };
  if (required.has("languages") && input.languages.length === 0) return { error: "required" as const };
  if (!input.privacy) return { error: "privacy" as const };
  for (const question of job.custom_questions ?? []) {
    if (!question.required) continue;
    const answer = input.answers.find((item) => item.questionId === question.id)?.answer?.trim();
    if (!answer) return { error: "required" as const };
  }

  const email = normalizeEmail(input.email);
  const candidateProfile = {
    full_name: input.fullName,
    email,
    phone: input.phone || null,
    residence_country: input.residenceCountry || null,
    city: input.city || null,
    linkedin: input.linkedin || null,
    portfolio: input.portfolio || null,
    languages: input.languages,
    experience: input.experience || null,
    salary_expectation: input.salary || null,
    salary_currency: input.salaryCurrency || null,
    availability: input.availability || null,
  };
  const findCandidate = () => db.from("careers_candidates").select("id").eq("email", email).is("anonymized_at", null).maybeSingle();
  const { data: existingCandidate, error: lookupError } = await findCandidate();
  if (lookupError) return { error: "generic" as const };
  let candidateId = existingCandidate?.id as string | undefined;
  if (candidateId) {
    const { data: duplicate, error: duplicateError } = await db
      .from("careers_applications").select("id").eq("job_id", job.id).eq("candidate_id", candidateId).maybeSingle();
    if (duplicateError) return { error: "generic" as const };
    if (duplicate) return { error: "duplicate" as const };
  }

  let storedPath: string | null = null;
  if (required.has("resume") || input.resumePath) {
    if (!input.resumePath) return { error: "file" as const };
    const intent = resumeIntent("application", email, job.id);
    if (!intent) return { error: "file" as const };
    const retained = await retainResume(db, input.resumePath, input.resumeBinding, intent, `resumes/${job.id}`);
    if ("error" in retained) return retained;
    storedPath = retained.storedPath;
  }

  const discardCopy = async () => {
    if (storedPath) await db.storage.from(RESUME_BUCKET).remove([storedPath]);
  };
  if (!candidateId) {
    const { data: created, error } = await db
      .from("careers_candidates")
      .insert({ ...candidateProfile, bio: input.presentation || null })
      .select("id")
      .single();
    // A simultaneous submission may have created this email. Reuse the identifier, never update the row.
    if (error?.code === "23505") candidateId = (await findCandidate()).data?.id;
    else if (!error) candidateId = created?.id;
    if (!candidateId) {
      await discardCopy();
      return { error: "generic" as const };
    }
  }

  const protocol = makeProtocol();
  const { data: application, error } = await db
    .from("careers_applications")
    .insert({
      protocol,
      job_id: job.id,
      candidate_id: candidateId,
      stage: "received",
      resume_path: storedPath,
      profile_snapshot: candidateProfile,
      presentation: input.presentation || null,
      privacy_accepted: true,
      locale: input.locale,
    })
    .select("id")
    .single();
  if (error || !application) {
    // Clear a copy only when Postgres explicitly rejected the write. A dropped response is inconclusive.
    if (error && /^\d{5}$/.test(error.code)) await discardCopy();
    return { error: error?.code === "23505" ? "duplicate" as const : "generic" as const };
  }
  if (storedPath) await db.storage.from(RESUME_BUCKET).remove([input.resumePath]);

  if (input.answers.length) {
    await db.from("careers_application_answers").insert(
      input.answers
        .filter((item) => item.answer.trim())
        .map((item) => ({ application_id: application.id, question_id: item.questionId, answer: item.answer.slice(0, 4000) })),
    );
  }
  await db.from("careers_application_history").insert({
    application_id: application.id,
    from_stage: null,
    to_stage: "received",
    note: "Candidatura recebida",
  });

  const settings = await getSettings();
  await notify(email, `Candidatura recebida ${protocol}`, `Protocolo: ${protocol}\nVaga: ${job.code}`);
  if (settings.notify_email) {
    await notify(settings.notify_email, `Nova candidatura ${protocol}`, `${input.fullName} · ${job.code}`);
  }
  return { ok: true as const, protocol };
}

export async function submitTalent(input: {
  honeypot: string;
  fullName: string;
  email: string;
  phone: string;
  residenceCountry: string;
  city: string;
  linkedin: string;
  portfolio: string;
  languages: { language: string; level: string }[];
  experience: string;
  bio: string;
  countries: string[];
  departments: string[];
  modes: string[];
  talentConsent: boolean;
  privacy: boolean;
  locale: string;
  resumePath: string;
  resumeBinding: string;
}, db = careersDb()) {
  if (input.honeypot) return { ok: true as const };
  if (!input.talentConsent) return { error: "talentConsent" as const };
  if (!input.privacy) return { error: "privacy" as const };
  if (!input.fullName || !isEmail(input.email)) return { error: "required" as const };
  if (!db) return { error: "unavailable" as const };
  let storedPath: string | null = null;
  if (input.resumePath) {
    const intent = resumeIntent("talent", input.email);
    if (!intent) return { error: "file" as const };
    const retained = await retainResume(db, input.resumePath, input.resumeBinding, intent, "talent");
    if ("error" in retained) return retained;
    storedPath = retained.storedPath;
  }
  const { error } = await db.from("careers_talent_pool").insert({
    full_name: input.fullName,
    email: normalizeEmail(input.email),
    phone: input.phone || null,
    residence_country: input.residenceCountry || null,
    city: input.city || null,
    linkedin: input.linkedin || null,
    portfolio: input.portfolio || null,
    languages: input.languages,
    experience: input.experience || null,
    bio: input.bio || null,
    resume_path: storedPath,
    interests_countries: input.countries,
    interests_departments: input.departments,
    interests_modes: input.modes,
    talent_consent: true,
    privacy_accepted: true,
    locale: input.locale,
  });
  if (error) {
    if (storedPath && /^\d{5}$/.test(error.code)) await db.storage.from(RESUME_BUCKET).remove([storedPath]);
    return { error: "generic" as const };
  }
  if (storedPath) await db.storage.from(RESUME_BUCKET).remove([input.resumePath]);
  return { ok: true as const };
}
