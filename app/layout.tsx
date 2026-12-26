import type { Metadata } from "next";
import { headers } from "next/headers";
import { ViSiteAnalytics } from "../src/analytics/ViSiteAnalytics";
import { AnalyticsPreferencePanel } from "../src/analytics/AnalyticsPreferencePanel";
import { SiteJsonLd } from "../src/components/SiteJsonLd";
import { RequestLocaleProvider } from "../src/i18n/RequestLocale";
import { SiteSearchProvider } from "../src/components/SiteSearch";
import { buildPageMetadata } from "../src/data/localeMetadata";
import { DEFAULT_LOCALE, isRtlLocale, isSupportedLocale, localeToHtmlLang, type Locale } from "../src/i18n";
import "./globals.css";
import "./institutional.css";
import "./mobile-system.css";
import "./site-search.css";
import "./site-header-layout.css";
import "./site-theme.css";
import "./market-editorial.css";
import "./mobile-dark-palette.css";
import "./site-buttons.css";
import { SiteThemeBoot } from "../src/theme/SiteThemeBoot";
import { SITE_THEME_BOOT_SCRIPT } from "../src/theme/siteTheme";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#030303",
};

export async function generateMetadata(): Promise<Metadata> {
  const headerStore = headers();
  const pathname = headerStore.get("x-varejo-pathname") ?? "/";
  const requestedLocale = headerStore.get("x-varejo-locale");
  const locale: Locale = isSupportedLocale(requestedLocale) ? requestedLocale : DEFAULT_LOCALE;
  return buildPageMetadata(pathname, locale);
}

function getRequestLocale(): Locale {
  const requestedLocale = headers().get("x-varejo-locale");
  return isSupportedLocale(requestedLocale) ? requestedLocale : DEFAULT_LOCALE;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = getRequestLocale();
  const path=headers().get("x-varejo-pathname") ?? "";
  const affiliatePrivate=path === "/afiliado" || path.startsWith("/afiliado/");

  return (
    <html lang={localeToHtmlLang(locale)} dir={isRtlLocale(locale) ? "rtl" : "ltr"} suppressHydrationWarning>
      <head>
        <meta charSet="UTF-8" />
        <script dangerouslySetInnerHTML={{ __html: SITE_THEME_BOOT_SCRIPT }} />
      </head>
      <body>
        <SiteThemeBoot />
        <SiteJsonLd />
        {!affiliatePrivate && <ViSiteAnalytics />}
        <RequestLocaleProvider locale={locale}><SiteSearchProvider locale={locale}>{children}</SiteSearchProvider></RequestLocaleProvider>
        {!affiliatePrivate && <AnalyticsPreferencePanel locale={locale} />}
      </body>
    </html>
  );
}
