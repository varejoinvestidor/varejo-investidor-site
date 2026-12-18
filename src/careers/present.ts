import { isLimitedWebsiteLocale } from "../i18n/locales";
import { localizedPath } from "../i18n/routing";
import { careersCopy } from "./copy";
import { acceptsApplications, isPublicJob } from "./logic";
import type { PublicJob } from "./logic";
import type { CareerDepartment, CareerJob, CareerTranslation } from "./types";

/** This path is emitted only for a vacancy with an exact public native record. */
export function publicCareerPath(locale: string, slug?: string) {
  const base = isLimitedWebsiteLocale(locale) ? `/${locale}/careers` : localizedPath("/careers", locale);
  return slug ? `${base}/${encodeURIComponent(slug)}` : base;
}

export function pickTranslation(translations: CareerTranslation[], locale: string, original: string) {
  const exact = translations.find((item) => item.locale === locale && item.title.trim() && item.summary.trim()) ?? null;
  if (isLimitedWebsiteLocale(locale)) return exact;
  return (
    translations.find((item) => item.locale === locale) ??
    translations.find((item) => item.locale === original) ??
    translations[0] ??
    null
  );
}

export function toPublicJob(
  job: CareerJob,
  translations: CareerTranslation[],
  countryCodes: string[],
  departments: CareerDepartment[],
  locale: string,
): PublicJob | null {
  if (!isPublicJob(job.status, job.publish_at)) return null;
  if (isLimitedWebsiteLocale(locale) && !acceptsApplications(job.status, job.close_at, job.publish_at)) return null;
  const translation = pickTranslation(
    translations.filter((item) => item.job_id === job.id),
    locale,
    job.original_locale,
  );
  if (!translation?.title) return null;
  const department = departments.find((item) => item.id === job.department_id);
  const copy = careersCopy(locale);
  const slug = department?.slug ?? "";
  const label =
    department?.labels?.[locale] ||
    (slug && slug in copy.dept ? copy.dept[slug as keyof typeof copy.dept] : "") ||
    (!isLimitedWebsiteLocale(locale) ? department?.name : "") ||
    "";
  return {
    id: job.id,
    slug: job.slug,
    code: job.code,
    title: translation.title,
    summary: translation.summary,
    city: job.city ?? "",
    departmentSlug: slug,
    departmentLabel: label,
    mode: job.work_mode,
    employmentType: job.employment_type,
    seniority: job.seniority,
    publishedAt: job.publish_at ?? job.created_at,
    countryCodes,
    scope: job.scope,
    languages: job.languages ?? [],
    featured: job.featured,
    status: job.status,
  };
}
