"use client";

import { getInstitutionLocaleCatalog } from "../../data/institutionLocaleCatalog";
import { isRtlLocale, localeToHtmlLang } from "../../i18n/locales";
import { useRequestLocale } from "../../i18n/RequestLocale";
import { InstitutionLogoCard } from "../private/InstitutionLogoCard";

export function InstitutionBrandGrid({ locale }: { locale: string }) {
  const { lang, local, global } = getInstitutionLocaleCatalog(useRequestLocale(locale));
  return (
    <div className="grid gap-8" lang={localeToHtmlLang(lang)} dir={isRtlLocale(lang) ? "rtl" : "ltr"} data-institution-catalog={lang}>
      <div data-institution-group="local">
        <h3 className="text-sm font-bold tracking-wide text-paper">{local.label}</h3>
        <p className="mt-1 text-xs text-paper/75" data-institution-markets>{local.markets}</p>
        <ul className="mt-4 grid list-none grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-5">
          {local.brands.map((brand) => <li className="min-w-0" key={brand.domain}><InstitutionLogoCard brand={brand} /></li>)}
        </ul>
      </div>
      <div data-institution-group="global">
        <h3 className="text-sm font-bold tracking-wide text-paper">{global.label}</h3>
        <ul className="mt-4 grid list-none grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-6">
          {global.brands.map((brand) => <li className="min-w-0" key={brand.domain}><InstitutionLogoCard brand={brand} /></li>)}
        </ul>
      </div>
    </div>
  );
}
