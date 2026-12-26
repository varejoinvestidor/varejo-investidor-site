"use client";

import Image from "next/image";
import { SiteChrome, SupportFooter, useSiteLocale } from "../SiteSections";
import { EditorialCardIllustration, type CardIllustration } from "../EditorialCardIllustration";
import { LANGUAGE_CATALOG } from "../../i18n/languageCatalog";
import { verifiedLocalizedPath } from "../../i18n/routing";
import type { PartnersPublicSettings } from "../../partners/publicSettingsModel";
import { INSTITUTIONAL_CHARACTER_ART } from "../../data/institutionalCharacterArt";
import { CommercialDonut, CommercialSimulator, EquitySimulator, PartnerFaq, exampleRows } from "./CommercialTools";
import { localizedPartnersCopy } from "./localizedPartnersCopy";
import mobile from "./PartnersMobileLayout.module.css";

const panel = "border-t border-white/10 px-5 py-12 md:px-8 md:py-16";
const inner = "mx-auto max-w-6xl min-w-0";
const copyText = "mt-3 max-w-3xl text-sm leading-7 text-paper/75";
const button = "mt-5 inline-flex min-h-11 items-center border border-rise/40 px-4 py-3 text-sm font-bold text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-rise";

export default function LocalizedPartners({ locale, settings }: { locale: "uk" | "ms"; settings: PartnersPublicSettings }) {
  const { t, changeLocale } = useSiteLocale();
  const c = localizedPartnersCopy[locale];
  const officialSupport = t.support.link === "https://wa.me/5519983393147" ? t.support.link : null;
  const careers = verifiedLocalizedPath("/careers", locale);
  const region = new Intl.DisplayNames(locale, { type: "region" });
  const marketLabel = (code: string) => /^[A-Z]{2}$/.test(code) ? region.of(code) : code;
  const languageCount = LANGUAGE_CATALOG.length.toLocaleString(locale);
  const art = [
    { src: "/characters/partners-etapa-formiga.webp", width: 1312, height: 1199 },
    { src: "/characters/lobo-xilo-partner-wolf.webp", width: 904, height: 1000 },
    INSTITUTIONAL_CHARACTER_ART.harpia,
  ];
  const roles = [
    { name: "Formiga", title: c.affiliate, text: c.affiliateCopy, rate: settings.affiliate, aid: "afiliados" },
    { name: "Lobo", title: c.leader, text: c.leaderCopy, rate: settings.leader, aid: "lideres" },
    ...(settings.equitySection ? [{ name: "Harpia", title: c.equityRole, text: c.equityRoleCopy, rate: settings.equity, aid: "estrutura" }] : []),
  ];
  const products: [string,string,string,string,CardIllustration][] = [
    ["Elite",c.eliteCopy,c.elitePrice,"/sinais","analysis"],
    [c.formation,c.formationCopy,c.formationPrice,"/educacao","packages"],
    [c.consulting,c.consultingCopy,c.consultingPrice,"/servicos","conversation"],
  ];
  const rows = exampleRows(locale, settings.affiliate, settings.leader, settings.house);
  const headings = [c.eligible,c.affiliate,c.leader,"Varejo Investidor"];
  return <div className="partners-page min-h-screen bg-ink text-paper">
    <SiteChrome locale={locale} t={t} onLocaleChange={changeLocale} />
    <main lang={locale} className="page-content">
      <section className="px-5 pb-14 pt-28 md:px-8 md:pt-36">
        <div className={inner + " grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]"}>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-rise">{c.badge}</p>
            <h1 className="mt-4 break-words font-serif text-4xl md:text-6xl">{settings.heroTitle || c.title}</h1>
            <p className="mt-5 text-lg leading-8 text-paper/75">{settings.heroSubtitle || c.description}</p>
            <a className={button} href="#ecossistema">{c.explore}</a>
            {officialSupport && <a className={button + " ms-2"} href="#formularios">{c.contact}</a>}
            <ul className="mt-6 flex flex-wrap gap-4 text-sm text-paper/70"><li>{c.since}</li><li>{languageCount} {locale === "uk" ? "мов" : "bahasa"}</li><li>{c.markets}</li></ul>
          </div>
          <EditorialCardIllustration name="home-journey" />
        </div>
      </section>
      <section className={panel}><div className={inner + " grid items-center gap-6 lg:grid-cols-2"}>
        <div><h2 className="font-serif text-4xl">{c.ambition}</h2><p className="mt-3 font-serif text-5xl text-rise">{c.amount}</p><p className={copyText}>{c.ambitionCopy}</p></div>
        <EditorialCardIllustration name="strategy" />
      </div></section>
      <section id="ecossistema" className={panel}><div className={inner}>
        <h2 className="font-serif text-4xl">{c.roles}</h2><p className={copyText}>{c.rolesNote}</p>
        <div className="mt-7 grid gap-5 md:grid-cols-3">{roles.map((role,index)=><article key={role.name} className="min-w-0 border border-white/10 p-5">
          <h3 className="font-serif text-2xl">{role.name} · {role.title}</h3><p className="mt-2 text-2xl font-bold text-rise">{role.rate}%</p>
          <div className="my-4 flex h-56 justify-center"><Image {...art[index]} alt="" className="h-full w-auto max-w-full object-contain" /></div>
          <p className={copyText}>{role.text}</p><a className={button} href={`#${role.aid}`}>{c.learn}<span className="sr-only">: {role.title}</span></a>
        </article>)}</div>
      </div></section>
      <section id="afiliados" className={panel}><div className={inner + " grid items-center gap-6 lg:grid-cols-2"}>
        <div><h2 className="font-serif text-4xl">{c.affiliate}</h2><p className={copyText}>{c.affiliateCopy}</p><h3 className="mt-5 font-serif text-2xl">{c.example}</h3><p className={copyText}>{c.exampleCopy}</p></div>
        <EditorialCardIllustration name="formiga" />
      </div></section>
      <section id="lideres" className={panel}><div className={inner + " grid items-center gap-6 lg:grid-cols-2"}><div><h2 className="font-serif text-4xl">{c.leader}</h2><p className={copyText}>{c.leaderCopy}</p></div><EditorialCardIllustration name="lobo" /></div></section>
      <section id="divisao-comercial" className={panel}><div className={inner}>
        <div className={mobile.commercialGrid + " grid items-center gap-6 md:grid-cols-[1fr_2fr]"}>
          <CommercialDonut affiliate={settings.affiliate} leader={settings.leader} house={settings.house} />
          <div className="min-w-0">
            <h2 className="font-serif text-4xl">{c.commercial}</h2><p className={copyText}>{c.commercialCopy}</p>
            <ul className="mt-4 grid gap-2 text-sm"><li>{c.affiliate}: {settings.affiliate}%</li><li>{c.leader}: {settings.leader}%</li><li>Varejo Investidor: {settings.house}% · {c.houseCopy}</li></ul>
            <div className={mobile.desktopTable + " mt-5 overflow-x-auto"}><table className="w-full text-start text-sm" aria-label={c.splitExamples}><thead><tr>{headings.map(x=><th key={x} scope="col" className="p-2 text-start">{x}</th>)}</tr></thead><tbody>{rows.map((row)=><tr key={row.gross} className="border-t border-white/10"><th scope="row" className="p-2 text-start">{row.gross}</th>{[row.affiliate,row.leader,row.house].map((value,i)=><td key={headings[i+1]} className="p-2">{value}</td>)}</tr>)}</tbody></table></div>
            <ul className={mobile.mobileList} aria-label={c.splitExamples}>{rows.map(row=><li key={row.gross}><small>{headings[0]}</small><strong>{row.gross}</strong><dl>{[row.affiliate,row.leader,row.house].map((value,i)=><div key={headings[i+1]}><dt>{headings[i+1]}</dt><dd>{value}</dd></div>)}</dl></li>)}</ul>
          </div>
        </div>
        <CommercialSimulator locale={locale} affiliate={settings.affiliate} leader={settings.leader} house={settings.house} title={c.simulator} disclaimer={c.simDisclaimer} />
      </div></section>
      {settings.equitySection && <section className={panel} id="estrutura"><div className={inner}>
        <h2 className="font-serif text-4xl">{c.equity}</h2><p className={copyText}>{c.equityCopy}</p>
        <p className="mt-5 text-2xl font-bold text-rise">{settings.equity}% · {c.equityRates}</p>
        <dl className="mt-5 grid gap-3 md:grid-cols-3">{[[c.allEquity,"100%"],[c.others,`${100-settings.equity}%`],[c.company,`${settings.equity}%`]].map(([label,value])=><div key={label} className="border border-white/10 p-4"><dt>{label}</dt><dd className="mt-2 font-bold">{value}</dd></div>)}</dl>
        <p className={copyText}>{c.equityNote} {c.equityRisk}</p><EquitySimulator locale={locale} equity={settings.equity} enabled={settings.equitySimulator} />
      </div></section>}
      <section className={panel}><div className={inner}><h2 className="font-serif text-4xl">{c.products}</h2><p className={copyText}>{c.productRules}</p>
        <div className="mt-6 grid gap-5 md:grid-cols-3">{products.map(([title,desc,price,path,illustration])=>{const href=verifiedLocalizedPath(path,locale);return <article key={title} className="border border-white/10 p-5"><h3 className="font-serif text-2xl">{title}</h3><EditorialCardIllustration name={illustration} compact /><p className={copyText}>{desc}</p><p className={copyText}>{price}</p>{href&&<a className={button} href={href}>{c.learn}<span className="sr-only">: {title}</span></a>}</article>})}</div>
      </div></section>
      <section className={panel}><div className={inner + " grid items-center gap-6 lg:grid-cols-2"}>
        <div><h2 className="font-serif text-4xl">{c.rewards}</h2><p className={copyText}>{c.rewardsCopy}</p><p className={copyText}>{c.rewardsNote}</p></div>
        <Image src="/characters/partners-reconhecimento.webp" alt="" width={840} height={560} unoptimized className="h-auto w-full object-contain" />
      </div></section>
      <section className={panel}><div className={inner}><h2 className="font-serif text-4xl">{c.offices}</h2><p className={copyText}>{c.officesCopy}</p></div></section>
      <section className={panel}><div className={inner}><h2 className="font-serif text-4xl">{c.global}</h2><p className={copyText}>{c.globalCopy}</p><ul className="mt-6 flex flex-wrap gap-2">{LANGUAGE_CATALOG.map(item=><li lang={item.locale} key={item.locale} className="border border-white/10 px-3 py-2 text-xs">{item.nativeName}</li>)}</ul>
        {settings.markets.length ? <ul className="mt-5 flex flex-wrap gap-2">{settings.markets.map(m=><li key={m.code} className="border border-white/10 px-3 py-2 text-xs">{marketLabel(m.code)} · {m.status==="active"?c.active:m.status==="developing"?c.developing:c.interest}</li>)}</ul> : <p className={copyText}>{c.noPresence}</p>}
      </div></section>
      <section className={panel}><div className={inner}><h2 className="font-serif text-4xl">{c.steps}</h2><ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{c.onboarding.map(([title,desc],i)=><li key={title} className="border border-white/10 p-4"><span aria-hidden className="text-rise">{i+1}</span><h3 className="mt-2 font-serif text-xl">{title}</h3><p className={copyText}>{desc}</p></li>)}</ol></div></section>
      <PartnerFaq title={c.faq} items={[...c.questions.map(([q,a])=>({q,a})), ...settings.faq, { q:c.brazil, a:c.brazilCopy }]} />
      <section className={panel} id="formularios"><div className={inner}><h2 className="font-serif text-4xl">{c.final}</h2><p className={copyText}>{c.finalCopy}</p>{officialSupport && <a className={button} href={officialSupport}>{c.contact} · WhatsApp</a>}
        <p className={copyText}>{c.careersCopy}</p>{careers && <a className={button} href={careers}>{c.careers}</a>}
      </div></section>
    </main>
    <SupportFooter locale={locale} t={t} onLocaleChange={changeLocale} />
  </div>;
}
