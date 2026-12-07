import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { CareersFrame } from "../../src/careers/CareersFrame";
import { CareersHome } from "../../src/careers/CareersHome";
import { careersCopy } from "../../src/careers/copy";
import { listCountries, listPublicJobs } from "../../src/careers/queries";
import { toPublicJob } from "../../src/careers/present";
import { isSupportedLocale } from "../../src/i18n/locales";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await currentLocale();
  const copy = careersCopy(locale);
  return {
    title: `${copy.heroTitle} | Varejo Investidor`,
    description: copy.heroText,
    alternates: { canonical: "/careers" },
  };
}

async function currentLocale() {
  const value = (await headers()).get("x-varejo-locale");
  return isSupportedLocale(value) ? value : "pt";
}

export default async function CareersPage() {
  const locale = await currentLocale();
  const suggested = (await cookies()).get("varejo_geo_country")?.value?.toUpperCase() || null;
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
