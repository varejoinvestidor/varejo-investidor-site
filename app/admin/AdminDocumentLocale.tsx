"use client";

import { useEffect } from "react";
import { isRtlLocale, localeToHtmlLang } from "../../src/i18n/locales";
import { localeFromPublicPath } from "../../src/i18n/routing";

export function AdminDocumentLocale() {
  useEffect(() => {
    // App Router can keep the public root layout on a soft navigation.
    // Also covers body-level dialogs and other portals outside the admin wrapper.
    const html = document.documentElement;
    const original = { lang: html.lang, dir: html.dir };
    html.lang = "pt-BR";
    html.dir = "ltr";

    return () => {
      // Do not overwrite a public page that already set its own attributes.
      if (html.lang !== "pt-BR" || html.dir !== "ltr") return;
      const locale = localeFromPublicPath(window.location.pathname);
      html.lang = locale ? localeToHtmlLang(locale) : original.lang;
      html.dir = locale ? (isRtlLocale(locale) ? "rtl" : "ltr") : original.dir;
    };
  }, []);

  return null;
}
