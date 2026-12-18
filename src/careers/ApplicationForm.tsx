"use client";

import { useState } from "react";
import { rolloutCareersUi } from "./rolloutCareersCopy";
import { careersCopy } from "./copy";
import { countryName } from "./iso3166";
import type { CustomQuestion } from "./types";

export function ApplicationForm({
  locale,
  slug,
  countries,
  questions,
}: {
  locale: string;
  slug: string;
  countries: { code: string; name: string }[];
  questions: CustomQuestion[];
}) {
  const copy = careersCopy(locale);
  const nativeUi = locale === "uk" || locale === "ms" ? rolloutCareersUi[locale] : null;
  const [languages, setLanguages] = useState([{ language: "", level: "intermediate" }]);
  const [protocol, setProtocol] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    const form = new FormData(event.currentTarget);
    const file = form.get("resume");
    let resumePath = "";
    let resumeName = "";
    if (file instanceof File && file.size > 0) {
      if (file.size > 10 * 1024 * 1024) {
        setPending(false);
        setError(copy.errors.size);
        return;
      }
      const slot = await fetch("/api/careers/resume-slot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name }),
      });
      const slotBody = (await slot.json()) as { path?: string; signedUrl?: string };
      if (!slot.ok || !slotBody.signedUrl || !slotBody.path) {
        setPending(false);
        setError(copy.errors.generic);
        return;
      }
      const uploaded = await fetch(slotBody.signedUrl, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type || "application/octet-stream" },
      });
      if (!uploaded.ok) {
        setPending(false);
        setError(copy.errors.generic);
        return;
      }
      resumePath = slotBody.path;
      resumeName = file.name;
    }
    const answers = questions.map((question) => ({
      questionId: question.id,
      answer: String(form.get(`q_${question.id}`) ?? ""),
    }));
    const response = await fetch("/api/careers/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jobSlug: slug,
        locale,
        fullName: String(form.get("fullName") ?? ""),
        email: String(form.get("email") ?? ""),
        phone: String(form.get("phone") ?? ""),
        residenceCountry: String(form.get("residenceCountry") ?? ""),
        city: String(form.get("city") ?? ""),
        linkedin: String(form.get("linkedin") ?? ""),
        portfolio: String(form.get("portfolio") ?? ""),
        languages: languages.filter((item) => item.language.trim()),
        experience: String(form.get("experience") ?? ""),
        salary: String(form.get("salary") ?? ""),
        salaryCurrency: String(form.get("salaryCurrency") ?? ""),
        availability: String(form.get("availability") ?? ""),
        presentation: String(form.get("presentation") ?? ""),
        privacy: form.get("privacy") === "on",
        resumePath,
        resumeName,
        answers,
        company_website: String(form.get("company_website") ?? ""),
      }),
    });
    const body = (await response.json()) as { protocol?: string; error?: string };
    setPending(false);
    if (!response.ok || body.error) {
      setError(copy.errors[body.error as keyof typeof copy.errors] ?? copy.errors.generic);
      return;
    }
    setProtocol(body.protocol ?? "");
  }

  if (protocol) {
    return (
      <div role="status" className="border border-[#0f8f56] p-6">
        <p className="font-serif text-2xl">{copy.form.success}</p>
        <p className="mt-3 text-sm text-white/70">{copy.form.protocol}</p>
        <p className="mt-1 font-mono text-lg text-[#3dce8a]">{protocol}</p>
      </div>
    );
  }

  const field = "border border-white/15 bg-black px-3 py-3 text-sm text-white";
  return (
    <form className="grid gap-3" onSubmit={onSubmit}>
      <input name="company_website" className="hidden" tabIndex={-1} autoComplete="off" />
      <input required name="fullName" placeholder={copy.form.name} aria-label={copy.form.name} className={field} />
      <input required type="email" name="email" placeholder={copy.form.email} aria-label={copy.form.email} className={field} />
      <input required name="phone" placeholder={copy.form.phone} aria-label={copy.form.phone} className={field} />
      <select required name="residenceCountry" aria-label={copy.form.country} className={field} defaultValue="">
        <option value="">{copy.form.country}</option>
        {countries.map((country) => (
          <option key={country.code} value={country.code}>{countryName(country.code, locale, country.name)}</option>
        ))}
      </select>
      <input required name="city" placeholder={copy.form.city} aria-label={copy.form.city} className={field} />
      <input name="linkedin" placeholder={copy.form.linkedin} aria-label={copy.form.linkedin} className={field} />
      <input name="portfolio" placeholder={copy.form.portfolio} aria-label={copy.form.portfolio} className={field} />
      <fieldset className="border border-white/10 p-3">
        <legend className="px-1 text-xs text-white/55">{copy.form.languages}</legend>
        {languages.map((item, index) => (
          <div key={index} className="mt-2 grid grid-cols-2 gap-2">
            <input aria-label={copy.filters.language} className={field} value={item.language} onChange={(event) => setLanguages((rows) => rows.map((row, i) => i === index ? { ...row, language: event.target.value } : row))} />
            <select aria-label={nativeUi?.proficiency} className={field} value={item.level} onChange={(event) => setLanguages((rows) => rows.map((row, i) => i === index ? { ...row, level: event.target.value } : row))}>
              {(["basic", "intermediate", "advanced", "native"] as const).map((level) => (
                <option key={level} value={level}>{copy.proficiency[level]}</option>
              ))}
            </select>
          </div>
        ))}
        <button type="button" className="mt-2 text-xs text-[#3dce8a]" onClick={() => setLanguages((rows) => [...rows, { language: "", level: "intermediate" }])}>{copy.form.addLanguage}</button>
      </fieldset>
      <textarea required name="experience" placeholder={copy.form.experience} aria-label={copy.form.experience} className={`${field} min-h-28`} />
      <div className="grid grid-cols-2 gap-2">
        <input name="salary" placeholder={copy.form.salary} aria-label={copy.form.salary} className={field} />
        <input name="salaryCurrency" placeholder={copy.form.currency} aria-label={copy.form.currency} className={field} />
      </div>
      <input required name="availability" placeholder={copy.form.availability} aria-label={copy.form.availability} className={field} />
      <textarea required name="presentation" placeholder={copy.form.presentation} aria-label={copy.form.presentation} className={`${field} min-h-28`} />
      {questions.map((question) => (
        <label key={question.id} className="text-sm text-white/70">
          {question.labels[locale] || question.labels.pt || question.labels.en || question.id}
          {question.required ? " *" : ""}
          <textarea name={`q_${question.id}`} required={question.required} className={`${field} mt-1 min-h-20 w-full`} />
        </label>
      ))}
      <label className="text-sm text-white/75">
        {copy.form.resume}
        <input required name="resume" type="file" accept=".pdf,.doc,.docx,application/pdf" className="mt-2 block w-full text-sm" />
        <span className="mt-1 block text-xs text-white/45">{copy.form.resumeHint}</span>
      </label>
      <label className="flex items-start gap-2 text-sm leading-6">
        <input required type="checkbox" name="privacy" className="mt-1" />
        {copy.form.privacy}
      </label>
      {error ? <p role="alert" className="text-sm text-[#ff8d7a]">{error}</p> : null}
      <button disabled={pending} className="min-h-12 bg-[#0f8f56] text-sm font-bold text-white disabled:opacity-60">
        {pending ? copy.form.sending : copy.form.submit}
      </button>
    </form>
  );
}
