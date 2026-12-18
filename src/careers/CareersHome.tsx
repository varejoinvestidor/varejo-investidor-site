"use client";

import { publicCareerPath } from "./present";
import { rolloutCareersUi } from "./rolloutCareersCopy";

import { FinanceCardMark } from "../components/FinanceCardVisual";

import { useMemo, useState } from "react";
import { DEPARTMENT_SLUGS, EMPLOYMENT_TYPES, SENIORITY_LEVELS, WORK_MODES } from "./catalog";
import { careersCopy } from "./copy";
import { countryName, flagEmoji } from "./iso3166";
import { filterJobs, pageWindow, type PublicJob } from "./logic";
import { INSTITUTIONAL_CHARACTER_ART } from "../data/institutionalCharacterArt";

type CountryOption = { code: string; name: string; flag: string };

export function CareersHome({
  locale,
  jobs,
  countries,
  suggestedCountry,
}: {
  locale: string;
  jobs: PublicJob[];
  countries: CountryOption[];
  suggestedCountry: string | null;
}) {
  const copy = careersCopy(locale);
  const nativeUi = locale === "uk" || locale === "ms" ? rolloutCareersUi[locale] : null;
  const [filters, setFilters] = useState({
    country: "ALL",
    city: "",
    department: "",
    mode: "",
    type: "",
    seniority: "",
    language: "",
    q: "",
  });
  const [page, setPage] = useState(1);
  const [talentOk, setTalentOk] = useState(false);
  const [talentError, setTalentError] = useState("");
  const [pending, setPending] = useState(false);

  const filtered = useMemo(() => filterJobs(jobs, filters), [jobs, filters]);
  const windowed = pageWindow(filtered, page, 9);
  const cities = useMemo(() => Array.from(new Set(jobs.map((job) => job.city).filter(Boolean))).sort(), [jobs]);
  const languages = useMemo(() => Array.from(new Set(jobs.flatMap((job) => job.languages))).sort(), [jobs]);
  const href = (slug: string) => publicCareerPath(locale, slug);

  function setFilter(key: keyof typeof filters, value: string) {
    setPage(1);
    setFilters((current) => ({ ...current, [key]: value }));
  }

  async function onTalent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTalentError("");
    setPending(true);
    const form = new FormData(event.currentTarget);
    const file = form.get("resume");
    let resumePath = "";
    let resumeName = "";
    if (file instanceof File && file.size > 0) {
      const slot = await fetch("/api/careers/resume-slot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name }),
      });
      const slotBody = (await slot.json()) as { path?: string; signedUrl?: string; error?: string };
      if (!slot.ok || !slotBody.path || !slotBody.signedUrl) {
        setPending(false);
        setTalentError(copy.errors.generic);
        return;
      }
      const uploaded = await fetch(slotBody.signedUrl, { method: "PUT", body: file, headers: { "Content-Type": file.type || "application/octet-stream" } });
      if (!uploaded.ok) {
        setPending(false);
        setTalentError(copy.errors.generic);
        return;
      }
      resumePath = slotBody.path;
      resumeName = file.name;
    }
    const response = await fetch("/api/careers/talent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: String(form.get("fullName") ?? ""),
        email: String(form.get("email") ?? ""),
        phone: String(form.get("phone") ?? ""),
        residenceCountry: String(form.get("residenceCountry") ?? ""),
        city: String(form.get("city") ?? ""),
        linkedin: String(form.get("linkedin") ?? ""),
        portfolio: String(form.get("portfolio") ?? ""),
        experience: String(form.get("experience") ?? ""),
        bio: String(form.get("bio") ?? ""),
        countries: form.getAll("countries").map(String),
        departments: form.getAll("departments").map(String),
        modes: form.getAll("modes").map(String),
        talentConsent: form.get("talentConsent") === "on",
        privacy: form.get("privacy") === "on",
        locale,
        resumePath,
        resumeName,
        company_website: String(form.get("company_website") ?? ""),
      }),
    });
    const body = (await response.json()) as { ok?: boolean; error?: string };
    setPending(false);
    if (!response.ok || body.error) {
      setTalentError(copy.errors[body.error as keyof typeof copy.errors] ?? copy.errors.generic);
      return;
    }
    setTalentOk(true);
  }

  return (
    <div className="careers-page bg-[#050505] text-[#f4f0e8]">
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-[1.1fr_0.9fr] md:py-24">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#3dce8a]">{copy.eyebrow}</p>
            <h1 className="mt-4 max-w-xl font-serif text-4xl leading-tight text-white md:text-6xl">{copy.heroTitle}</h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/70 md:text-lg">{copy.heroText}</p>
            <a href="#oportunidades" className="mt-8 inline-flex min-h-12 items-center bg-[#0f8f56] px-6 text-sm font-bold text-white">
              {copy.explore}
            </a>
          </div>
          <div className="relative min-h-[280px]">
            <img
              {...INSTITUTIONAL_CHARACTER_ART.trio}
              alt={nativeUi?.trio ?? "Formiga, Lobo e Harpia"}
              className="mx-auto w-full max-w-md object-contain"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-5 py-16 md:grid-cols-3">
        <h2 className="md:col-span-3 font-serif text-3xl text-white">{copy.cultureTitle}</h2>
        {([
          [copy.antTitle, copy.antText, "time"],
          [copy.wolfTitle, copy.wolfText, "research"],
          [copy.harpyTitle, copy.harpyText, "world"],
        ] as const).map(([title, text, mark]) => (
          <article key={title} className="border border-white/10 bg-white/[0.03] p-6">
            <FinanceCardMark kind={mark} />
            <h3 className="mt-3 font-serif text-2xl text-white">{title}</h3>
            <p className="mt-3 text-sm leading-7 text-white/70">{text}</p>
          </article>
        ))}
      </section>

      <section id="oportunidades" className="border-t border-white/10">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="font-serif text-3xl text-white">{copy.jobsTitle}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-white/65">{copy.jobsText}</p>
          {suggestedCountry ? (
            <button
              type="button"
              className="mt-4 text-sm text-[#3dce8a] underline"
              onClick={() => setFilter("country", suggestedCountry)}
            >
              {copy.filters.suggested}: {countryName(suggestedCountry, locale, suggestedCountry)}. {copy.filters.applySuggestion}
            </button>
          ) : null}
          <div className="mt-8 grid gap-3 md:grid-cols-4">
            <label className="text-xs text-white/60">
              {copy.filters.country}
              <select className="mt-1 w-full border border-white/15 bg-black px-3 py-2 text-sm text-white" value={filters.country} onChange={(event) => setFilter("country", event.target.value)}>
                <option value="ALL">{copy.allCountries}</option>
                <option value="GLOBAL">{copy.global}</option>
                <option value="REMOTE">{copy.remoteWorld}</option>
                {countries.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.flag} {countryName(country.code, locale, country.name)}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs text-white/60">
              {copy.filters.city}
              <input list="career-cities" className="mt-1 w-full border border-white/15 bg-black px-3 py-2 text-sm text-white" value={filters.city} onChange={(event) => setFilter("city", event.target.value)} />
              <datalist id="career-cities">
                {cities.map((city) => (
                  <option key={city} value={city} />
                ))}
              </datalist>
            </label>
            <label className="text-xs text-white/60">
              {copy.filters.department}
              <select className="mt-1 w-full border border-white/15 bg-black px-3 py-2 text-sm text-white" value={filters.department} onChange={(event) => setFilter("department", event.target.value)}>
                <option value="">{copy.filters.all}</option>
                {DEPARTMENT_SLUGS.map((slug) => (
                  <option key={slug} value={slug}>{copy.dept[slug]}</option>
                ))}
              </select>
            </label>
            <label className="text-xs text-white/60">
              {copy.filters.mode}
              <select className="mt-1 w-full border border-white/15 bg-black px-3 py-2 text-sm text-white" value={filters.mode} onChange={(event) => setFilter("mode", event.target.value)}>
                <option value="">{copy.filters.all}</option>
                {WORK_MODES.map((mode) => (
                  <option key={mode} value={mode}>{copy.mode[mode]}</option>
                ))}
              </select>
            </label>
            <label className="text-xs text-white/60">
              {copy.filters.type}
              <select className="mt-1 w-full border border-white/15 bg-black px-3 py-2 text-sm text-white" value={filters.type} onChange={(event) => setFilter("type", event.target.value)}>
                <option value="">{copy.filters.all}</option>
                {EMPLOYMENT_TYPES.map((type) => (
                  <option key={type} value={type}>{copy.type[type]}</option>
                ))}
              </select>
            </label>
            <label className="text-xs text-white/60">
              {copy.filters.seniority}
              <select className="mt-1 w-full border border-white/15 bg-black px-3 py-2 text-sm text-white" value={filters.seniority} onChange={(event) => setFilter("seniority", event.target.value)}>
                <option value="">{copy.filters.all}</option>
                {SENIORITY_LEVELS.map((level) => (
                  <option key={level} value={level}>{copy.seniority[level]}</option>
                ))}
              </select>
            </label>
            <label className="text-xs text-white/60">
              {copy.filters.language}
              <select className="mt-1 w-full border border-white/15 bg-black px-3 py-2 text-sm text-white" value={filters.language} onChange={(event) => setFilter("language", event.target.value)}>
                <option value="">{copy.filters.all}</option>
                {languages.map((language) => (
                  <option key={language} value={language}>{language}</option>
                ))}
              </select>
            </label>
            <label className="text-xs text-white/60">
              {copy.filters.search}
              <input className="mt-1 w-full border border-white/15 bg-black px-3 py-2 text-sm text-white" value={filters.q} onChange={(event) => setFilter("q", event.target.value)} />
            </label>
          </div>
          <button
            type="button"
            className="mt-3 text-xs font-bold uppercase tracking-[0.14em] text-white/60"
            onClick={() => {
              setPage(1);
              setFilters({ country: "ALL", city: "", department: "", mode: "", type: "", seniority: "", language: "", q: "" });
            }}
          >
            {copy.filters.clear}
          </button>

          {windowed.total === 0 ? (
            <div className="mt-10 border border-white/10 p-8">
              <h3 className="font-serif text-2xl">{copy.emptyTitle}</h3>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-white/70">{copy.emptyText}</p>
              <a href="#talentos" className="mt-6 inline-flex min-h-11 items-center bg-[#0f8f56] px-5 text-sm font-bold text-white">{copy.talentCta}</a>
            </div>
          ) : (
            <>
              <div className="mt-8 grid gap-4 md:grid-cols-2">
                {windowed.items.map((job) => (
                  <article key={job.id} className="flex flex-col border border-white/10 bg-white/[0.03] p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-serif text-2xl text-white">{job.title}</h3>
                      <span className="text-lg" aria-hidden>{flagEmoji(job.countryCodes[0] ?? (job.scope === "global" ? "GLOBAL" : ""))}</span>
                    </div>
                    <p className="mt-2 text-sm text-[#3dce8a]">
                      {job.countryCodes.map((code) => countryName(code, locale, code)).join(" · ") || (job.scope === "global" ? copy.global : "")}
                      {job.city ? ` · ${job.city}` : ""}
                    </p>
                    <p className="mt-3 text-xs uppercase tracking-[0.12em] text-white/50">
                      {job.departmentLabel} · {copy.mode[job.mode]} · {copy.type[job.employmentType as keyof typeof copy.type]} · {copy.seniority[job.seniority as keyof typeof copy.seniority]}
                    </p>
                    <p className="mt-3 text-sm leading-6 text-white/75">{job.summary}</p>
                    <p className="mt-3 text-xs text-white/45">{copy.published}: {job.publishedAt ? new Date(job.publishedAt).toLocaleDateString(locale) : ""}</p>
                    <a href={href(job.slug)} className="mt-5 inline-flex min-h-11 items-center justify-center border border-[#0f8f56] px-4 text-sm font-bold text-[#3dce8a]">
                      {copy.cardCta}
                    </a>
                  </article>
                ))}
              </div>
              {windowed.pages > 1 ? (
                <div className="mt-6 flex items-center gap-3 text-sm">
                  <button type="button" aria-label={nativeUi?.previous} disabled={windowed.page === 1} onClick={() => setPage(windowed.page - 1)} className="border border-white/20 px-3 py-2 disabled:opacity-40">←</button>
                  <span>{windowed.page} / {windowed.pages}</span>
                  <button type="button" aria-label={nativeUi?.next} disabled={windowed.page === windowed.pages} onClick={() => setPage(windowed.page + 1)} className="border border-white/20 px-3 py-2 disabled:opacity-40">→</button>
                </div>
              ) : null}
            </>
          )}
        </div>
      </section>

      <section id="talentos" className="border-t border-white/10">
        <div className="mx-auto max-w-3xl px-5 py-16">
          <h2 className="font-serif text-3xl text-white">{copy.talentTitle}</h2>
          <p className="mt-3 text-sm leading-7 text-white/70">{copy.talentText}</p>
          {talentOk ? <p role="status" className="mt-6 text-[#3dce8a]">{copy.form.success}</p> : (
            <form className="mt-8 grid gap-3" onSubmit={onTalent}>
              <input name="company_website" className="hidden" tabIndex={-1} autoComplete="off" />
              <input required name="fullName" placeholder={copy.form.name} aria-label={copy.form.name} className="border border-white/15 bg-black px-3 py-3 text-sm" />
              <input required type="email" name="email" placeholder={copy.form.email} aria-label={copy.form.email} className="border border-white/15 bg-black px-3 py-3 text-sm" />
              <input name="phone" placeholder={copy.form.phone} aria-label={copy.form.phone} className="border border-white/15 bg-black px-3 py-3 text-sm" />
              <input name="residenceCountry" placeholder={copy.form.country} aria-label={copy.form.country} className="border border-white/15 bg-black px-3 py-3 text-sm" />
              <input name="city" placeholder={copy.form.city} aria-label={copy.form.city} className="border border-white/15 bg-black px-3 py-3 text-sm" />
              <input name="linkedin" placeholder={copy.form.linkedin} aria-label={copy.form.linkedin} className="border border-white/15 bg-black px-3 py-3 text-sm" />
              <input name="portfolio" placeholder={copy.form.portfolio} aria-label={copy.form.portfolio} className="border border-white/15 bg-black px-3 py-3 text-sm" />
              <textarea name="experience" placeholder={copy.form.experience} aria-label={copy.form.experience} className="min-h-24 border border-white/15 bg-black px-3 py-3 text-sm" />
              <textarea name="bio" placeholder={copy.form.presentation} aria-label={copy.form.presentation} className="min-h-24 border border-white/15 bg-black px-3 py-3 text-sm" />
              <label className="text-xs text-white/60">
                {copy.filters.country}
                <select multiple name="countries" className="mt-1 h-36 w-full border border-white/15 bg-black px-3 py-2 text-sm">
                  {countries.map((country) => (
                    <option key={country.code} value={country.code}>
                      {country.flag} {countryName(country.code, locale, country.name)}
                    </option>
                  ))}
                </select>
              </label>
              <fieldset className="border border-white/10 p-3">
                <legend className="px-1 text-xs text-white/60">{copy.filters.department}</legend>
                {DEPARTMENT_SLUGS.map((slug) => (
                  <label key={slug} className="mt-1 flex items-center gap-2 text-sm">
                    <input type="checkbox" name="departments" value={slug} />
                    {copy.dept[slug]}
                  </label>
                ))}
              </fieldset>
              <fieldset className="border border-white/10 p-3">
                <legend className="px-1 text-xs text-white/60">{copy.filters.mode}</legend>
                {WORK_MODES.map((mode) => (
                  <label key={mode} className="mt-1 flex items-center gap-2 text-sm">
                    <input type="checkbox" name="modes" value={mode} />
                    {copy.mode[mode]}
                  </label>
                ))}
              </fieldset>
              <label className="text-sm text-white/70">
                {copy.form.resume}
                <input name="resume" type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="mt-2 block w-full text-sm" />
                <span className="mt-1 block text-xs text-white/45">{copy.form.resumeHint}</span>
              </label>
              <label className="flex items-start gap-2 text-sm leading-6 text-white/75">
                <input required type="checkbox" name="privacy" className="mt-1" />
                {copy.form.privacy}
              </label>
              <label className="flex items-start gap-2 text-sm leading-6 text-white/75">
                <input required type="checkbox" name="talentConsent" className="mt-1" />
                {copy.form.talentConsent}
              </label>
              {talentError ? <p role="alert" className="text-sm text-[#ff8d7a]">{talentError}</p> : null}
              <button disabled={pending} className="min-h-12 bg-[#0f8f56] text-sm font-bold text-white disabled:opacity-60">
                {pending ? copy.form.sending : copy.form.talentSubmit}
              </button>
            </form>
          )}
        </div>
      </section>
      {nativeUi ? <section className="mx-auto max-w-3xl space-y-4 px-5 pb-16">
        <h2 className="font-serif text-3xl">{nativeUi.faq}</h2>
        {[ [nativeUi.q1, nativeUi.a1], [nativeUi.q2, nativeUi.a2] ].map(([question, answer]) => (
          <details key={question} className="border border-white/15 p-4">
            <summary className="cursor-pointer font-bold">{question}</summary>
            <p className="pt-3 text-sm leading-7">{answer}</p>
          </details>
        ))}
      </section> : null}
    </div>
  );
}
