import { RESUME_BUCKET } from "./catalog";
import { careersDb, getSettings } from "./queries";
import { acceptsApplications, isEmail, makeProtocol, validateResume } from "./logic";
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
  });
  return response.ok;
}

export async function createResumeSlot(filename: string) {
  const db = careersDb();
  if (!db) return { error: "unavailable" as const };
  const safe = filename.toLowerCase().replace(/[^a-z0-9.]+/g, "-").slice(-80);
  const path = `incoming/${crypto.randomUUID()}-${safe}`;
  const { data, error } = await db.storage.from(RESUME_BUCKET).createSignedUploadUrl(path);
  if (error || !data) return { error: "upload" as const };
  return { path, token: data.token, signedUrl: data.signedUrl };
}

export async function readResume(path: string) {
  const db = careersDb();
  if (!db) return null;
  if (!path.startsWith("incoming/") && !path.startsWith("resumes/")) return null;
  const { data, error } = await db.storage.from(RESUME_BUCKET).download(path);
  if (error || !data) return null;
  const bytes = new Uint8Array(await data.arrayBuffer());
  return bytes;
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
  resumeName: string;
  answers: { questionId: string; answer: string }[];
  honeypot: string;
};

export async function submitApplication(input: ApplyInput) {
  if (input.honeypot) return { ok: true as const, protocol: "VI-IGNORED" };
  const db = careersDb();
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

  let storedPath: string | null = null;
  if (required.has("resume") || input.resumePath) {
    if (!input.resumePath) return { error: "file" as const };
    const bytes = await readResume(input.resumePath);
    if (!bytes) return { error: "file" as const };
    const invalid = validateResume(bytes, input.resumeName || input.resumePath);
    if (invalid) return { error: invalid };
    storedPath = `resumes/${job.id}/${crypto.randomUUID()}-${input.resumeName.replace(/[^a-zA-Z0-9.]+/g, "-")}`;
    const moved = await db.storage.from(RESUME_BUCKET).upload(storedPath, bytes, { contentType: "application/octet-stream", upsert: false });
    if (moved.error) return { error: "generic" as const };
    await db.storage.from(RESUME_BUCKET).remove([input.resumePath]);
  }

  const email = input.email.trim().toLowerCase();
  const { data: existingCandidate } = await db.from("careers_candidates").select("id").eq("email", email).maybeSingle();
  let candidateId = existingCandidate?.id as string | undefined;
  if (!candidateId) {
    const { data: created, error } = await db
      .from("careers_candidates")
      .insert({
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
        bio: input.presentation || null,
      })
      .select("id")
      .single();
    if (error || !created) return { error: "generic" as const };
    candidateId = created.id as string;
  } else {
    await db
      .from("careers_candidates")
      .update({
        full_name: input.fullName,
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
        bio: input.presentation || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", candidateId);
  }

  const { data: duplicate } = await db
    .from("careers_applications")
    .select("id")
    .eq("job_id", job.id)
    .eq("candidate_id", candidateId)
    .maybeSingle();
  if (duplicate) {
    if (storedPath) await db.storage.from(RESUME_BUCKET).remove([storedPath]);
    return { error: "duplicate" as const };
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
      presentation: input.presentation || null,
      privacy_accepted: true,
      locale: input.locale,
    })
    .select("id")
    .single();
  if (error || !application) return { error: "generic" as const };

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
  resumeName: string;
}) {
  if (input.honeypot) return { ok: true as const };
  if (!input.talentConsent) return { error: "talentConsent" as const };
  if (!input.privacy) return { error: "privacy" as const };
  if (!input.fullName || !isEmail(input.email)) return { error: "required" as const };
  const db = careersDb();
  if (!db) return { error: "unavailable" as const };
  let storedPath: string | null = null;
  if (input.resumePath) {
    const bytes = await readResume(input.resumePath);
    if (!bytes) return { error: "file" as const };
    const invalid = validateResume(bytes, input.resumeName || input.resumePath);
    if (invalid) return { error: invalid };
    storedPath = `talent/${crypto.randomUUID()}-${input.resumeName.replace(/[^a-zA-Z0-9.]+/g, "-")}`;
    const moved = await db.storage.from(RESUME_BUCKET).upload(storedPath, bytes, { contentType: "application/octet-stream" });
    if (moved.error) return { error: "generic" as const };
    await db.storage.from(RESUME_BUCKET).remove([input.resumePath]);
  }
  const { error } = await db.from("careers_talent_pool").insert({
    full_name: input.fullName,
    email: input.email.trim().toLowerCase(),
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
  if (error) return { error: "generic" as const };
  return { ok: true as const };
}
