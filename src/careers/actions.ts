"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { APPLICATION_STAGES, JOB_STATUSES, type ApplicationStage, type JobStatus } from "./catalog";
import { requireCareersAccess } from "./guard";
import { slugify } from "./logic";
import { careersDb, seedCareersCatalog } from "./queries";

async function audit(actorId: string, action: string, entity: string, entityId: string, payload: Record<string, unknown> = {}) {
  const db = careersDb();
  if (!db) return;
  await db.from("careers_audit_logs").insert({ actor_id: actorId, action, entity, entity_id: entityId, payload });
}

export async function seedCatalogAction() {
  const { user } = await requireCareersAccess();
  const result = await seedCareersCatalog();
  await audit(user.id, "seed_catalog", "careers", "catalog", { ok: result.ok });
  revalidatePath("/admin/recrutamento");
}

export async function saveJobAction(formData: FormData) {
  const { user } = await requireCareersAccess();
  const db = careersDb();
  if (!db) return;
  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const locale = String(formData.get("locale") ?? "pt");
  const slugInput = String(formData.get("slug") ?? "").trim();
  const slug = slugify(slugInput || title);
  const status = String(formData.get("status") ?? "draft") as JobStatus;
  if (!JOB_STATUSES.includes(status) || !title) return;
  const countries = formData.getAll("countries").map(String);
  const questionsRaw = String(formData.get("questions") ?? "").trim();
  const questions = questionsRaw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const [label, required] = line.split("|");
      return { id: `q${index + 1}`, required: required?.trim() === "required", labels: { [locale]: label.trim() } };
    });
  const steps = String(formData.get("steps") ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const languages = String(formData.get("languages") ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const requiredFields = formData.getAll("required_fields").map(String);
  const payload = {
    code: String(formData.get("code") ?? "").trim() || `VI-${Date.now().toString().slice(-6)}`,
    slug,
    department_id: String(formData.get("department_id") ?? "") || null,
    status,
    work_mode: String(formData.get("work_mode") ?? "remote"),
    employment_type: String(formData.get("employment_type") ?? "full_time"),
    seniority: String(formData.get("seniority") ?? "mid"),
    city: String(formData.get("city") ?? "").trim() || null,
    publish_at: String(formData.get("publish_at") ?? "") || null,
    close_at: String(formData.get("close_at") ?? "") || null,
    featured: formData.get("featured") === "on",
    salary_visible: formData.get("salary_visible") === "on",
    salary_min: Number(formData.get("salary_min") || 0) || null,
    salary_max: Number(formData.get("salary_max") || 0) || null,
    salary_currency: String(formData.get("salary_currency") ?? "").trim() || null,
    original_locale: locale,
    scope: countries.includes("GLOBAL") || formData.get("scope") === "global" ? "global" : "restricted",
    required_fields: requiredFields,
    custom_questions: questions,
    process_steps: steps,
    languages,
    owner_id: String(formData.get("owner_id") ?? "") || user.id,
    updated_at: new Date().toISOString(),
  };
  let jobId = id;
  if (id) {
    await db.from("careers_jobs").update(payload).eq("id", id);
  } else {
    const { data } = await db.from("careers_jobs").insert(payload).select("id").single();
    jobId = data?.id ?? "";
  }
  if (!jobId) return;
  await db.from("careers_job_translations").upsert(
    {
      job_id: jobId,
      locale,
      title,
      summary: String(formData.get("summary") ?? ""),
      about: String(formData.get("about") ?? ""),
      responsibilities: String(formData.get("responsibilities") ?? ""),
      requirements: String(formData.get("requirements") ?? ""),
      nice_to_have: String(formData.get("nice_to_have") ?? ""),
      benefits: String(formData.get("benefits") ?? ""),
    },
    { onConflict: "job_id,locale" },
  );
  await db.from("careers_job_countries").delete().eq("job_id", jobId);
  if (countries.length) {
    await db.from("careers_job_countries").insert(countries.map((iso) => ({ job_id: jobId, iso_code: iso })));
  }
  await audit(user.id, id ? "update_job" : "create_job", "careers_jobs", jobId, { status, slug });
  revalidatePath("/careers");
  revalidatePath(`/careers/${slug}`);
  redirect(`/admin/recrutamento/vagas/${jobId}`);
}

export async function duplicateJobAction(formData: FormData) {
  const { user } = await requireCareersAccess();
  const db = careersDb();
  if (!db) return;
  const id = String(formData.get("id") ?? "");
  const { data: job } = await db.from("careers_jobs").select("*").eq("id", id).maybeSingle();
  if (!job) return;
  const { data: translations } = await db.from("careers_job_translations").select("*").eq("job_id", id);
  const { data: countries } = await db.from("careers_job_countries").select("iso_code").eq("job_id", id);
  const { id: _ignored, created_at: _created, ...rest } = job as Record<string, unknown>;
  const slug = `${job.slug}-copia-${Date.now().toString().slice(-4)}`;
  const { data: created } = await db
    .from("careers_jobs")
    .insert({ ...rest, slug, code: `${job.code}-C`, status: "draft", updated_at: new Date().toISOString() })
    .select("id")
    .single();
  if (!created) return;
  if (translations?.length) {
    await db.from("careers_job_translations").insert(
      translations.map((row) => ({ ...row, job_id: created.id })),
    );
  }
  if (countries?.length) {
    await db.from("careers_job_countries").insert(countries.map((row) => ({ job_id: created.id, iso_code: row.iso_code })));
  }
  await audit(user.id, "duplicate_job", "careers_jobs", created.id, { from: id });
  redirect(`/admin/recrutamento/vagas/${created.id}`);
}

export async function setJobStatusAction(formData: FormData) {
  const { user } = await requireCareersAccess();
  const db = careersDb();
  if (!db) return;
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as JobStatus;
  if (!JOB_STATUSES.includes(status)) return;
  const patch: Record<string, unknown> = { status, updated_at: new Date().toISOString() };
  if (status === "published") patch.publish_at = new Date().toISOString();
  await db.from("careers_jobs").update(patch).eq("id", id);
  await audit(user.id, "status_job", "careers_jobs", id, { status });
  revalidatePath("/careers");
  redirect("/admin/recrutamento/vagas");
}

export async function moveApplicationAction(formData: FormData) {
  const { user } = await requireCareersAccess();
  const db = careersDb();
  if (!db) return;
  const id = String(formData.get("id") ?? "");
  const stage = String(formData.get("stage") ?? "") as ApplicationStage;
  if (!APPLICATION_STAGES.includes(stage)) return;
  const { data: current } = await db.from("careers_applications").select("stage").eq("id", id).maybeSingle();
  await db.from("careers_applications").update({ stage, updated_at: new Date().toISOString() }).eq("id", id);
  await db.from("careers_application_history").insert({
    application_id: id,
    from_stage: current?.stage ?? null,
    to_stage: stage,
    actor_id: user.id,
  });
  await audit(user.id, "move_application", "careers_applications", id, { stage });
  revalidatePath("/admin/recrutamento/candidaturas");
}

export async function addNoteAction(formData: FormData) {
  const { user } = await requireCareersAccess();
  const db = careersDb();
  if (!db) return;
  const candidateId = String(formData.get("candidate_id") ?? "");
  const body = String(formData.get("body") ?? "").trim();
  if (!candidateId || !body) return;
  await db.from("careers_candidate_notes").insert({
    candidate_id: candidateId,
    application_id: String(formData.get("application_id") ?? "") || null,
    author_id: user.id,
    body: body.slice(0, 4000),
    rating: Number(formData.get("rating") || 0) || null,
    tags: String(formData.get("tags") ?? "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  });
  await audit(user.id, "note", "careers_candidates", candidateId);
  redirect(`/admin/recrutamento/candidaturas/${String(formData.get("application_id") ?? "")}`);
}

export async function saveDepartmentAction(formData: FormData) {
  const { user } = await requireCareersAccess();
  const db = careersDb();
  if (!db) return;
  const id = String(formData.get("id") ?? "");
  const slug = slugify(String(formData.get("slug") ?? ""));
  const name = String(formData.get("name") ?? "").trim();
  if (!slug || !name) return;
  const row = {
    slug,
    name,
    labels: { pt: name, en: String(formData.get("name_en") ?? "") || name },
    active: formData.get("active") === "on",
    sort_order: Number(formData.get("sort_order") || 0),
    updated_at: new Date().toISOString(),
  };
  if (id) await db.from("careers_departments").update(row).eq("id", id);
  else await db.from("careers_departments").insert(row);
  await audit(user.id, "save_department", "careers_departments", slug);
  revalidatePath("/admin/recrutamento/departamentos");
}

export async function toggleCountryAction(formData: FormData) {
  const { user } = await requireCareersAccess();
  const db = careersDb();
  if (!db) return;
  const code = String(formData.get("iso_code") ?? "");
  const enabled = formData.get("enabled") === "true";
  await db
    .from("careers_countries")
    .update({
      recruitment_enabled: enabled,
      primary_language: String(formData.get("primary_language") ?? "") || null,
      currency: String(formData.get("currency") ?? "") || null,
      regional_owner_id: String(formData.get("regional_owner_id") ?? "") || null,
      updated_at: new Date().toISOString(),
    })
    .eq("iso_code", code);
  await audit(user.id, "toggle_country", "careers_countries", code, { enabled });
  revalidatePath("/admin/recrutamento/paises");
}

export async function saveSettingsAction(formData: FormData) {
  const { user, profile } = await requireCareersAccess();
  if (profile.role !== "admin") return;
  const db = careersDb();
  if (!db) return;
  await db.from("careers_settings").upsert({
    id: 1,
    retention_days: Math.max(30, Number(formData.get("retention_days") || 730)),
    notify_email: String(formData.get("notify_email") ?? "").trim() || null,
    required_fields: formData.getAll("required_fields").map(String),
    updated_at: new Date().toISOString(),
  });
  const email = String(formData.get("recruiter_email") ?? "").trim().toLowerCase();
  if (email) {
    const { data: found } = await db.from("profiles").select("id").eq("email", email).maybeSingle();
    if (found?.id) await db.from("careers_recruiters").upsert({ user_id: found.id }, { onConflict: "user_id" });
  }
  await audit(user.id, "settings", "careers_settings", "1");
  revalidatePath("/admin/recrutamento/configuracoes");
}

async function anonymizeCandidate(actorId: string, id: string) {
  const db = careersDb();
  if (!db || !id) return;
  const { error } = await db
    .from("careers_candidates")
    .update({
      full_name: "Anonimizado",
      email: `anon-${id.slice(0, 8)}@anon.local`,
      phone: null,
      residence_country: null,
      city: null,
      linkedin: null,
      portfolio: null,
      languages: [],
      experience: null,
      salary_expectation: null,
      salary_currency: null,
      availability: null,
      bio: null,
      anonymized_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) return;
  const { data: apps } = await db.from("careers_applications").select("resume_path").eq("candidate_id", id);
  const paths = (apps ?? []).map((row) => row.resume_path).filter(Boolean) as string[];
  if (paths.length) await db.storage.from("careers-resumes").remove(paths);
  await db.from("careers_candidate_notes").delete().eq("candidate_id", id);
  await db.from("careers_applications").update({ resume_path: null, presentation: null, profile_snapshot: null }).eq("candidate_id", id);
  await audit(actorId, "anonymize", "careers_candidates", id);
}

export async function anonymizeCandidateAction(formData: FormData) {
  const { user, profile } = await requireCareersAccess();
  if (profile.role !== "admin") return;
  await anonymizeCandidate(user.id, String(formData.get("id") ?? ""));
  redirect("/admin/recrutamento/candidaturas");
}

export async function applyRetentionAction() {
  const { user, profile } = await requireCareersAccess();
  if (profile.role !== "admin") return;
  const db = careersDb();
  if (!db) return;
  const { data: settings } = await db.from("careers_settings").select("retention_days").eq("id", 1).maybeSingle();
  const days = settings?.retention_days ?? 730;
  const cutoff = new Date(Date.now() - days * 86400000).toISOString();
  const { data: old } = await db.from("careers_candidates").select("id").lt("created_at", cutoff).is("anonymized_at", null);
  for (const row of old ?? []) await anonymizeCandidate(user.id, row.id as string);
  await audit(user.id, "retention", "careers_candidates", "batch", { days, count: old?.length ?? 0 });
  revalidatePath("/admin/recrutamento");
}
