import { serializeJsonLd } from "../../../src/security/serializeJsonLd";
import type { Metadata } from "next";
import { shareSummary } from "../../../src/seo/socialImage";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ApplicationForm } from "../../../src/careers/ApplicationForm";
import { careersCopy } from "../../../src/careers/copy";
import { countryName, flagEmoji } from "../../../src/careers/iso3166";
import { employmentTypeLd, jobPostingEligible } from "../../../src/careers/logic";
import { pickTranslation, publicCareerPath } from "../../../src/careers/present";
import { getJobBySlug, listCountries } from "../../../src/careers/queries";
import { CareersFrame } from "../../../src/careers/CareersFrame";
import { CopyLinkButton } from "../../../src/careers/CopyLinkButton";
import { absoluteSiteUrl } from "../../../src/config/site";
import { isLimitedWebsiteLocale, isSupportedLocale } from "../../../src/i18n/locales";
import { rolloutCareersUi } from "../../../src/careers/rolloutCareersCopy";

function currentLocale() {
  const value = headers().get("x-varejo-locale");
  return isSupportedLocale(value) ? value : "pt";
}

export async function getPageMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  return careerJobMetadata(currentLocale(), params.slug);
}

export async function careerJobMetadata(locale: string, slug: string): Promise<Metadata> {
  const found = await getJobBySlug(slug);
  if (!found || !(jobPostingEligible({ status: found.job.status, publishAt: found.job.publish_at, closeAt: found.job.close_at }) || found.job.status === "paused")) {
    return { title: `${careersCopy(locale).heroTitle} | Varejo Investidor`, robots: { index: false } };
  }
  const translation = pickTranslation(found.translations, locale, found.job.original_locale);
  const path = publicCareerPath(locale, found.job.slug);
  const copy = careersCopy(locale);
  const native = translation?.locale === locale ? translation : null;
  if (isLimitedWebsiteLocale(locale) && !native) return { title: `${copy.heroTitle} | Varejo Investidor`, robots: { index: false } };
  const description = native?.summary?.trim() || native?.about?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 190) || copy.heroText;
  const title = native?.title || `${copy.heroTitle} · ${found.job.code}`;
  return {
    ...shareSummary(path, `${title} | Varejo Investidor`, description, locale),
    ...(found.job.status === "paused" ? { robots: { index: false, follow: true } } : {}),
    alternates: { canonical: path },
  };
}

export async function CareerJobPage({ params }: { params: { slug: string } }) {
  return renderCareerJob(currentLocale(), params.slug);
}

export async function renderCareerJob(locale: string, slug: string) {
  const copy = careersCopy(locale);
  const nativeUi = isLimitedWebsiteLocale(locale) ? rolloutCareersUi[locale] : null;
  const found = await getJobBySlug(slug);
  if (!found) notFound();
  const visible = jobPostingEligible({ status: found.job.status, publishAt: found.job.publish_at, closeAt: found.job.close_at }) || found.job.status === "paused";
  if (!visible) notFound();
  const translation = pickTranslation(found.translations, locale, found.job.original_locale);
  if (!translation) notFound();
  const fallback = translation.locale !== locale;
  const department = found.departments.find((item) => item.id === found.job.department_id);
  const countries = await listCountries(false);
  const place = found.countryCodes
    .map((code) => `${flagEmoji(code)} ${countryName(code, locale, countries.find((item) => item.iso_code === code)?.name ?? code)}`)
    .join(" · ");
  const path = publicCareerPath(locale, found.job.slug);
  const url = absoluteSiteUrl(path);
  const eligible = jobPostingEligible({ status: found.job.status, publishAt: found.job.publish_at, closeAt: found.job.close_at });
  const jsonLd = eligible
    ? {
        "@context": "https://schema.org/",
        "@type": "JobPosting",
        title: translation.title,
        description: `<p>${translation.about || translation.summary}</p>`,
        identifier: { "@type": "PropertyValue", name: "Varejo Investidor", value: found.job.code },
        datePosted: (found.job.publish_at ?? found.job.created_at).slice(0, 10),
        validThrough: found.job.close_at ?? undefined,
        employmentType: employmentTypeLd(found.job.employment_type),
        hiringOrganization: {
          "@type": "Organization",
          name: "Varejo Investidor",
          sameAs: "https://www.varejoinvestidor.com",
        },
        jobLocation: found.countryCodes
          .filter((code) => code !== "GLOBAL" && code !== "REMOTE")
          .map((code) => ({
            "@type": "Place",
            address: {
              "@type": "PostalAddress",
              addressCountry: code,
              addressLocality: found.job.city || undefined,
            },
          })),
        jobLocationType: found.job.work_mode === "remote" || found.job.work_mode === "remote_international" ? "TELECOMMUTE" : undefined,
        applicantLocationRequirements:
          found.job.scope === "global"
            ? { "@type": "Country", name: "Worldwide" }
            : undefined,
        baseSalary:
          found.job.salary_visible && found.job.salary_min
            ? {
                "@type": "MonetaryAmount",
                currency: found.job.salary_currency || "USD",
                value: {
                  "@type": "QuantitativeValue",
                  minValue: found.job.salary_min,
                  maxValue: found.job.salary_max ?? found.job.salary_min,
                  unitText: "MONTH",
                },
              }
            : undefined,
      }
    : null;

  const questions = found.job.custom_questions ?? [];
  const missingRequiredQuestion = Boolean(nativeUi && questions.some((q) => q.required && !q.labels[locale]?.trim()));
  const blocks = [
    [copy.about, translation.about],
    [copy.responsibilities, translation.responsibilities],
    [copy.requirements, translation.requirements],
    [copy.nice, translation.nice_to_have],
    [copy.benefits, translation.benefits],
  ].filter(([, text]) => text?.trim());

  return (
    <CareersFrame>
      <main className="careers-page bg-[#050505] text-[#f4f0e8]">
        {jsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} /> : null}
        <article className="mx-auto max-w-3xl px-5 py-16">
          {nativeUi ? <a className="mb-4 inline-block text-sm underline" href={publicCareerPath(locale)}>{nativeUi.back}</a> : null}
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#3dce8a]">{found.job.code}</p>
          <h1 className="mt-3 font-serif text-4xl text-white md:text-5xl">{translation.title}</h1>
          {fallback ? <p className="mt-3 text-sm text-white/55">{copy.originalLanguage}</p> : null}
          <p className="mt-4 text-sm leading-7 text-white/70">{translation.summary}</p>
          <dl className="mt-6 grid gap-2 text-sm text-white/75">
            <div>{copy.location}: {place || copy.global}{found.job.city ? ` · ${found.job.city}` : ""}</div>
            {(() => {
              const label = department?.labels?.[locale] || (nativeUi ? copy.dept[department?.slug as keyof typeof copy.dept] : department?.name);
              return label ? <div>{copy.filters.department}: {label}</div> : null;
            })()}
            <div>{copy.filters.mode}: {copy.mode[found.job.work_mode]}</div>
            <div>{copy.filters.type}: {copy.type[found.job.employment_type]}</div>
            <div>{copy.filters.seniority}: {copy.seniority[found.job.seniority]}</div>
            {found.job.salary_visible && found.job.salary_min ? (
              <div>
                {copy.salary}: {found.job.salary_currency} {found.job.salary_min}
                {found.job.salary_max ? ` – ${found.job.salary_max}` : ""}
              </div>
            ) : null}
            {found.job.languages?.length ? <div>{copy.languages}: {found.job.languages.join(", ")}</div> : null}
            <div>{copy.deadline}: {found.job.close_at ? new Date(found.job.close_at).toLocaleDateString(locale) : copy.noDeadline}</div>
          </dl>
          {!nativeUi && found.job.process_steps?.length ? (
            <section className="mt-8">
              <h2 className="font-serif text-2xl">{copy.stages}</h2>
              <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-white/75">
                {found.job.process_steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </section>
          ) : null}
          {blocks.map(([title, text]) => (
            <section key={title} className="mt-8">
              <h2 className="font-serif text-2xl">{title}</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-white/75">{text}</p>
            </section>
          ))}
          <div className="mt-8 flex flex-wrap gap-3 text-sm">
            <a className="border border-white/20 px-3 py-2" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer">{copy.linkedin}</a>
            <a className="border border-white/20 px-3 py-2" href={`https://wa.me/?text=${encodeURIComponent(`${translation.title} ${url}`)}`} target="_blank" rel="noreferrer">{copy.whatsapp}</a>
            <CopyLinkButton url={url} label={copy.copyLink} copied={copy.copied} />
          </div>
          <section id="candidatar" className="mt-12">
            <h2 className="font-serif text-3xl">{copy.apply}</h2>
            {found.job.status === "paused" || !eligible ? (
              <p className="mt-4 text-sm text-white/70">{copy.errors.closed}</p>
            ) : missingRequiredQuestion ? (
              <p className="mt-4 text-sm">{nativeUi?.unavailable}</p>
            ) : (
              <div className="mt-6">
                <ApplicationForm
                  locale={locale}
                  slug={found.job.slug}
                  questions={nativeUi ? questions.filter((q) => q.labels[locale]?.trim()) : questions}
                  countries={countries.filter((item) => !item.is_special).map((item) => ({ code: item.iso_code, name: item.name }))}
                />
              </div>
            )}
          </section>
        </article>
      </main>
    </CareersFrame>
  );
}
