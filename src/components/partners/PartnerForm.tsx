"use client";

import { FormEvent, useState } from "react";
import type { PartnerCategory, PartnersCopy } from "../../partners/copy";

type Props = {
  id: string;
  category: PartnerCategory;
  copy: PartnersCopy;
  locale: string;
  extra?: Array<"city" | "experience" | "structure" | "investment" | "proposal" | "specialty" | "history" | "links" | "presentation" | "whatsapp" | "audience" | "team" | "linkedin" | "area" | "goals" | "market">;
};

export function PartnerForm({ id, category, copy, locale, extra = [] }: Props) {
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error" | "pending">("idle");
  const [message, setMessage] = useState("");
  const f = copy.form;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (String(form.get("company_site") ?? "")) return;
    if (!form.get("consent")) {
      setStatus("error");
      setMessage(f.required);
      return;
    }
    setStatus("sending");
    setMessage("");
    const payload = Object.fromEntries(form.entries());
    try {
      const res = await fetch("/api/partners/interest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, category, locale }),
      });
      const data = (await res.json()) as { error?: string; pending?: boolean };
      if (res.status === 503) {
        setStatus("pending");
        setMessage(data.error || f.pending);
        return;
      }
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || f.error);
        return;
      }
      setStatus("ok");
      setMessage(f.success);
      event.currentTarget.reset();
    } catch {
      setStatus("error");
      setMessage(f.error);
    }
  }

  const field = "partner-field mt-1 w-full border px-3 py-3 text-sm outline-none";

  return (
    <form id={id} onSubmit={onSubmit} className="partner-form mt-8 grid gap-4 border p-5 md:p-6">
      <input type="text" name="company_site" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {category === "economic" ? <input type="hidden" name="intent" value="corporate" /> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <label className="partner-label text-[11px] font-bold uppercase tracking-[0.14em]">
          {f.name}
          <input name="name" required className={field} />
        </label>
        <label className="partner-label text-[11px] font-bold uppercase tracking-[0.14em]">
          {f.email}
          <input name="email" type="email" required className={field} />
        </label>
        {extra.includes("whatsapp") ? (
          <label className="partner-label text-[11px] font-bold uppercase tracking-[0.14em]">
            WhatsApp
            <input name="whatsapp" required inputMode="tel" placeholder="+55" className={field} />
          </label>
        ) : null}
        <label className="partner-label text-[11px] font-bold uppercase tracking-[0.14em]">
          {f.country}
          <input name="country" required className={field} />
        </label>
        <label className="partner-label text-[11px] font-bold uppercase tracking-[0.14em]">
          {f.language}
          <input name="language" required defaultValue={locale} className={field} />
        </label>
        {extra.includes("city") ? (
          <label className="partner-label text-[11px] font-bold uppercase tracking-[0.14em]">
            {f.city}
            <input name="city" required className={field} />
          </label>
        ) : null}
        {extra.includes("specialty") ? (
          <label className="partner-label text-[11px] font-bold uppercase tracking-[0.14em] md:col-span-2">
            {f.specialty}
            <input name="specialty" required className={field} />
          </label>
        ) : null}
      </div>
      {extra.includes("experience") ? (
        <label className="partner-label text-[11px] font-bold uppercase tracking-[0.14em]">
          {f.experience}
          <textarea name="experience" required rows={3} className={field} />
        </label>
      ) : null}
      {extra.includes("history") ? (
        <label className="partner-label text-[11px] font-bold uppercase tracking-[0.14em]">
          {f.history}
          <textarea name="history" required rows={3} className={field} />
        </label>
      ) : null}
      {extra.includes("structure") ? (
        <label className="partner-label text-[11px] font-bold uppercase tracking-[0.14em]">
          {f.structure}
          <textarea name="structure" required rows={3} className={field} />
        </label>
      ) : null}
      {extra.includes("investment") ? (
        <label className="partner-label text-[11px] font-bold uppercase tracking-[0.14em]">
          {f.investment}
          <input name="investment" className={field} />
        </label>
      ) : null}
      {extra.includes("proposal") ? (
        <label className="partner-label text-[11px] font-bold uppercase tracking-[0.14em]">
          {f.proposal}
          <textarea name="proposal" required rows={4} className={field} />
        </label>
      ) : null}
      {extra.includes("links") ? (
        <label className="partner-label text-[11px] font-bold uppercase tracking-[0.14em]">
          {f.links}
          <textarea name="links" rows={2} className={field} />
        </label>
      ) : null}
      {extra.includes("audience") ? (
        <label className="partner-label text-[11px] font-bold uppercase tracking-[0.14em]">
          Audiência
          <input name="audience" className={field} />
        </label>
      ) : null}
      {extra.includes("area") ? (
        <label className="partner-label text-[11px] font-bold uppercase tracking-[0.14em]">
          Área de interesse
          <input name="area" className={field} />
        </label>
      ) : null}
      {extra.includes("team") ? (
        <label className="partner-label text-[11px] font-bold uppercase tracking-[0.14em]">
          Pessoas na equipe
          <input name="team_size" className={field} />
        </label>
      ) : null}
      {extra.includes("market") ? (
        <label className="partner-label text-[11px] font-bold uppercase tracking-[0.14em]">
          Mercado
          <input name="market" className={field} />
        </label>
      ) : null}
      {extra.includes("goals") ? (
        <label className="partner-label text-[11px] font-bold uppercase tracking-[0.14em]">
          Objetivos de longo prazo
          <textarea name="goals" rows={3} className={field} />
        </label>
      ) : null}
      {extra.includes("linkedin") ? (
        <label className="partner-label text-[11px] font-bold uppercase tracking-[0.14em]">
          LinkedIn
          <input name="linkedin" className={field} />
        </label>
      ) : null}
      {extra.includes("presentation") ? (
        <label className="partner-label text-[11px] font-bold uppercase tracking-[0.14em]">
          {f.presentation}
          <textarea name="presentation" required rows={4} className={field} />
        </label>
      ) : null}
      <label className="partner-consent flex items-start gap-3 text-sm leading-6">
        <input name="consent" type="checkbox" required className="mt-1" />
        <span>{f.consent}</span>
      </label>
      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full border border-gold bg-gold px-5 py-3 text-xs font-black uppercase tracking-[0.16em] text-ink disabled:opacity-60 md:w-auto"
      >
        {status === "sending" ? f.sending : f.submit}
      </button>
      {message ? (
        <p className={`text-sm ${status === "ok" ? "text-rise" : "text-fall"}`} role="status">
          {message}
        </p>
      ) : null}
    </form>
  );
}
