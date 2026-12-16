import { createPublisherServiceClient } from "../publisher/supabase/service";
import { DEPARTMENT_DEFAULTS, RESUME_BUCKET } from "./catalog";
import { ISO_COUNTRIES, flagEmoji } from "./iso3166";
import type { CareerCountry, CareerDepartment, CareerJob, CareerSettings, CareerTranslation } from "./types";

export function careersDb() {
  return createPublisherServiceClient();
}

function missing(error: { message?: string } | null) {
  const message = error?.message ?? "";
  return message.includes("careers_") || message.includes("schema cache") || message.includes("does not exist");
}

export async function careersSchemaReady() {
  const db = careersDb();
  if (!db) return false;
  const { error } = await db.from("careers_jobs").select("id", { head: true, count: "exact" });
  if (!error) return true;
  return !missing(error) ? true : false;
}

export async function listDepartments(activeOnly = false): Promise<CareerDepartment[]> {
  const db = careersDb();
  if (!db) return [];
  let query = db.from("careers_departments").select("*").order("sort_order");
  if (activeOnly) query = query.eq("active", true);
  const { data } = await query;
  return (data ?? []) as CareerDepartment[];
}

export async function listCountries(enabledOnly = false): Promise<CareerCountry[]> {
  const db = careersDb();
  if (!db) return fallbackCountries(enabledOnly);
  let query = db.from("careers_countries").select("*").order("is_special", { ascending: false }).order("name");
  if (enabledOnly) query = query.eq("recruitment_enabled", true);
  const { data, error } = await query;
  if (error || !data?.length) return fallbackCountries(enabledOnly);
  return data as CareerCountry[];
}

function fallbackCountries(enabledOnly: boolean): CareerCountry[] {
  const specials: CareerCountry[] = [
    { iso_code: "GLOBAL", name: "Global", flag: "🌐", primary_language: null, currency: null, recruitment_enabled: true, regional_owner_id: null, is_special: true },
    { iso_code: "REMOTE", name: "Remoto internacional", flag: "✈", primary_language: null, currency: null, recruitment_enabled: true, regional_owner_id: null, is_special: true },
  ];
  const rows = ISO_COUNTRIES.map((item) => ({
    iso_code: item.code,
    name: item.name,
    flag: flagEmoji(item.code),
    primary_language: item.language,
    currency: item.currency,
    recruitment_enabled: true,
    regional_owner_id: null,
    is_special: false,
  }));
  const all = [...specials, ...rows];
  return enabledOnly ? all.filter((row) => row.recruitment_enabled) : all;
}

export async function listPublicJobs() {
  const db = careersDb();
  if (!db) return { jobs: [] as CareerJob[], translations: [] as CareerTranslation[], countries: [] as { job_id: string; iso_code: string }[], departments: [] as CareerDepartment[] };
  const [{ data: jobs }, { data: translations }, { data: links }, departments] = await Promise.all([
    db
      .from("careers_jobs")
      .select("*")
      .in("status", ["published", "scheduled"])
      .order("featured", { ascending: false })
      .order("publish_at", { ascending: false }),
    db.from("careers_job_translations").select("*"),
    db.from("careers_job_countries").select("job_id, iso_code"),
    listDepartments(true),
  ]);
  return {
    jobs: (jobs ?? []) as CareerJob[],
    translations: (translations ?? []) as CareerTranslation[],
    countries: (links ?? []) as { job_id: string; iso_code: string }[],
    departments,
  };
}

export async function getJobBySlug(slug: string) {
  const db = careersDb();
  if (!db) return null;
  const { data: job } = await db.from("careers_jobs").select("*").eq("slug", slug).maybeSingle();
  if (!job) return null;
  const [{ data: translations }, { data: links }, departments] = await Promise.all([
    db.from("careers_job_translations").select("*").eq("job_id", job.id),
    db.from("careers_job_countries").select("iso_code").eq("job_id", job.id),
    listDepartments(false),
  ]);
  return {
    job: job as CareerJob,
    translations: (translations ?? []) as CareerTranslation[],
    countryCodes: ((links ?? []) as { iso_code: string }[]).map((row) => row.iso_code),
    departments,
  };
}

export async function getSettings(): Promise<CareerSettings> {
  const db = careersDb();
  const fallback: CareerSettings = { id: 1, retention_days: 730, notify_email: null, required_fields: [] };
  if (!db) return fallback;
  const { data } = await db.from("careers_settings").select("*").eq("id", 1).maybeSingle();
  return (data as CareerSettings | null) ?? fallback;
}

export async function seedCareersCatalog() {
  const db = careersDb();
  if (!db) return { ok: false as const, reason: "no-service-role" };
  for (const [index, item] of DEPARTMENT_DEFAULTS.entries()) {
    await db.from("careers_departments").upsert(
      { slug: item.slug, name: item.name, labels: { pt: item.name }, sort_order: index + 1, active: true },
      { onConflict: "slug" },
    );
  }
  const specials = [
    { iso_code: "GLOBAL", name: "Global", flag: "🌐", is_special: true, recruitment_enabled: true },
    { iso_code: "REMOTE", name: "Remoto internacional", flag: "✈", is_special: true, recruitment_enabled: true },
  ];
  await db.from("careers_countries").upsert(specials, { onConflict: "iso_code" });
  const countries = ISO_COUNTRIES.map((item) => ({
    iso_code: item.code,
    name: item.name,
    flag: flagEmoji(item.code),
    primary_language: item.language,
    currency: item.currency,
    recruitment_enabled: true,
    is_special: false,
  }));
  for (let i = 0; i < countries.length; i += 80) {
    const { error } = await db.from("careers_countries").upsert(countries.slice(i, i + 80), { onConflict: "iso_code" });
    if (error) return { ok: false as const, reason: error.message };
  }
  await db.from("careers_settings").upsert({ id: 1, retention_days: 730, required_fields: [] }, { onConflict: "id" });
  const { data: buckets } = await db.storage.listBuckets();
  if (!buckets?.some((bucket) => bucket.id === RESUME_BUCKET)) {
    await db.storage.createBucket(RESUME_BUCKET, { public: false, fileSizeLimit: 10 * 1024 * 1024 });
  }
  return { ok: true as const };
}
