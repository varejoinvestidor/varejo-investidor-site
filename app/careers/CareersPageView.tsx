import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { CareersFrame } from "../../src/careers/CareersFrame";
import { CareersHome } from "../../src/careers/CareersHome";
import { shareSummary } from "../../src/seo/socialImage";
import { careersCopy } from "../../src/careers/copy";
import { listCountries, listPublicJobs } from "../../src/careers/queries";
import { publicCareerPath, toPublicJob } from "../../src/careers/present";
import { isSupportedLocale } from "../../src/i18n/locales";

export function careersMetadata(locale: string): Metadata {
  const copy = careersCopy(locale);
  return {
    ...shareSummary(publicCareerPath(locale), `${copy.heroTitle} | Varejo Investidor`, copy.heroText, locale),
    alternates: locale === "uk" || locale === "ms" ? {
      canonical: publicCareerPath(locale), languages: { uk: "/uk/careers", ms: "/ms/careers" },
    } : { canonical: "/careers" },
  };
}

function currentLocale() {
  const value = headers().get("x-varejo-locale");
  return isSupportedLocale(value) ? value : "pt";
}

export async function getPageMetadata() {
  return careersMetadata(currentLocale());
}

export function CareersPage() {
  return renderCareers(currentLocale());
}

export async function renderCareers(locale: string) {
  const suggested = cookies().get("varejo_geo_country")?.value?.toUpperCase() || null;
  const [bundle, countries] = await Promise.all([listPublicJobs(), listCountries(true)]);
  const jobs = bundle.jobs
    .map((job) =>
      toPublicJob(
        job,
        bundle.translations,
        bundle.countries.filter((link) => link.job_id === job.id).map((link) => link.iso_code),
        bundle.departments,
        locale,
      ),
    )
    .filter((job): job is NonNullable<typeof job> => Boolean(job));

  return (
    <CareersFrame>
      <main>
        <CareersHome
          locale={locale}
          jobs={jobs}
          suggestedCountry={suggested && /^[A-Z]{2}$/.test(suggested) ? suggested : null}
          countries={countries
            .filter((country) => !country.is_special)
            .map((country) => ({ code: country.iso_code, name: country.name, flag: country.flag }))}
        />
      </main>
    </CareersFrame>
  );
}
