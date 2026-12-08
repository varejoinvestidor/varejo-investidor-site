import { NextResponse, type NextRequest } from "next/server";
import {
  LANGUAGE_GATE_COOKIE,
  LANGUAGE_GATE_PATH,
} from "./src/i18n/languageCatalog";
import { DEFAULT_LOCALE, isSupportedLocale, type SupportedLocale } from "./src/i18n/locales";
import { localeFromPublicPath, localizedPath, normalizeUrlLocaleSegment } from "./src/i18n/routing";
import { localeFromAcceptLanguage, suggestLocale } from "./src/i18n/suggestLocale";
import { countryCodeFromRequestHeaders } from "./src/analytics/regions";
import { eliteReportPaths, getEliteReportLocale } from "./src/data/eliteReportPaths";
import { refreshPublisherSession } from "./src/publisher/supabase/middleware";

function canonicalPublicRedirect(pathname: string) {
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/auth") ||
    pathname.startsWith("/banners-preview") ||
    pathname.startsWith("/idioma")
  ) {
    return null;
  }
  const aliases: Record<string, string> = {
    signals: "sinais",
    education: "educacao",
    services: "servicos",
    about: "sobre",
    home: "",
    articles: "artigos",
    insights: "artigos",
    "global-articles": "artigos",
    "global-insights": "artigos",
    "artigos-globais": "artigos",
    "articulos-globales": "artigos",
    "insights-globais": "artigos",
    "insights-globales": "artigos",
    formiga: "nivel-formiga",
    lobo: "nivel-lobo",
    harpia: "nivel-harpia",
  };
  const parts = pathname.split("/").filter(Boolean);
  if (!parts.length) return null;
  const locale = normalizeUrlLocaleSegment(parts[0]);
  const pageIndex = locale ? 1 : 0;
  const alias = aliases[parts[pageIndex]?.toLowerCase() ?? ""];
  if (alias === undefined) return null;
  const next = [...parts];
  if (alias) next[pageIndex] = alias;
  else next.splice(pageIndex, 1);
  const target = `/${next.join("/")}`.replace(/\/$/, "") || "/";
  return target === pathname ? null : target;
}

function isPublisherPath(pathname: string) {
  return pathname === "/admin" || pathname.startsWith("/admin/") || pathname.startsWith("/auth/");
}

function isSearchBot(userAgent: string | null) {
  if (!userAgent) return false;
  // WhatsApp has a dedicated user agent that may not contain 'bot' or 'crawler'.
  // This only skips the public language picker; protected layouts still enforce auth.
  return /^WhatsApp(?:[/ ]|$)/i.test(userAgent) || /googlebot|bingbot|slurp|duckduckbot|baiduspider|yandex|facebookexternalhit|twitterbot|linkedinbot|lighthouse|bot|crawler|spider|preview/i.test(
    userAgent,
  );
}

function hasCompletedLanguageGate(request: NextRequest) {
  return (
    request.cookies.get(LANGUAGE_GATE_COOKIE)?.value === "1" ||
    request.cookies.get("varejo_language_selected")?.value === "true"
  );
}

function getSavedLocaleFromCookies(request: NextRequest): SupportedLocale | null {
  const saved =
    request.cookies.get("varejo_language")?.value ??
    request.cookies.get("language")?.value ??
    request.cookies.get("varejo-investidor-locale")?.value;
  return isSupportedLocale(saved) ? saved : null;
}

function isChannelsLanding(pathname: string) {
  const parts = pathname.split("/").filter(Boolean);
  return (parts.length === 1 && parts[0] === "canais-whatsapp") ||
    (parts.length === 2 && Boolean(normalizeUrlLocaleSegment(parts[0])) && parts[1] === "canais-whatsapp");
}

function isLanguageGateExempt(pathname: string) {
  // The WhatsApp landing asks for its own channel language, so don't add a second picker.
  if (isChannelsLanding(pathname)) return true;
  if (pathname === "/api" || pathname.startsWith("/api/")) return true;
  if (pathname === LANGUAGE_GATE_PATH || pathname.startsWith(`${LANGUAGE_GATE_PATH}/`)) return true;
  if (isPublisherPath(pathname)) return true;
  if (pathname === "/auth/callback" || pathname.startsWith("/auth/")) return true;
  return false;
}

function getLocaleFromRequest(request: NextRequest) {
  const firstSegment = request.nextUrl.pathname.split("/").filter(Boolean)[0];
  const urlLocale = normalizeUrlLocaleSegment(firstSegment);
  if (urlLocale) return urlLocale;
  if (!firstSegment) return "pt";
  const reportLocale = getEliteReportLocale(request.nextUrl.pathname);
  if (reportLocale) return reportLocale;
  const publicPathLocale = localeFromPublicPath(request.nextUrl.pathname);
  if (publicPathLocale) return publicPathLocale;

  const savedLocale = getSavedLocaleFromCookies(request);
  if (savedLocale) return savedLocale;

  return localeFromAcceptLanguage(request.headers.get("accept-language"));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const canonicalRedirect = canonicalPublicRedirect(pathname);
  if (canonicalRedirect) {
    const url = request.nextUrl.clone();
    url.pathname = canonicalRedirect;
    return NextResponse.redirect(url, 301);
  }

  if (pathname.startsWith("/api/") && !pathname.startsWith("/api/publisher/") && !pathname.startsWith("/api/cron/")) {
    return NextResponse.next();
  }

  if (!isSearchBot(request.headers.get("user-agent"))) {
    if (!isLanguageGateExempt(pathname) && !hasCompletedLanguageGate(request)) {
      const gateUrl = request.nextUrl.clone();
      gateUrl.pathname = LANGUAGE_GATE_PATH;
      const returnTo = `${pathname}${request.nextUrl.search}`;
      if (returnTo && returnTo !== "/") {
        gateUrl.searchParams.set("returnTo", returnTo);
      }
      const redirect = NextResponse.redirect(gateUrl);
      const country = countryCodeFromRequestHeaders(request.headers);
      const suggested = suggestLocale({
        countryCode: country,
        acceptLanguage: request.headers.get("accept-language"),
      });
      redirect.cookies.set("varejo_geo_country", country ?? "", { path: "/", maxAge: 3600, sameSite: "lax" });
      redirect.cookies.set("varejo_geo_locale", suggested.locale, { path: "/", maxAge: 3600, sameSite: "lax" });
      return redirect;
    }

    if (hasCompletedLanguageGate(request) && pathname === "/") {
      const saved = getSavedLocaleFromCookies(request);
      if (saved) {
        const target = localizedPath("/", saved);
        if (target !== pathname) {
          return NextResponse.redirect(new URL(target, request.url));
        }
      }
    }
  }

  const requestHeaders = new Headers(request.headers);
  const locale = getLocaleFromRequest(request);
  requestHeaders.set("x-varejo-locale", locale);
  requestHeaders.set("x-varejo-pathname", pathname);

  const parts = request.nextUrl.pathname.split("/").filter(Boolean);
  const firstSegment = parts[0];
  const urlLocale = normalizeUrlLocaleSegment(firstSegment);

  if (urlLocale) {
    const rest = parts.slice(1);
    const firstPageSegment = rest[0]?.toLowerCase();
    const targetUrl = request.nextUrl.clone();
    let targetPath: string | null = null;

    const localizedPageAliases: Record<string, string> = {
      sinais: "signals",
      educacao: "education",
      servicos: "services",
      sobre: "about",
    };

    const rootHandledPages = new Set([
      "select",
      "private",
      "partners",
      "careers",
      "ferramentas",
      "mesa-proprietaria",
      "calculadora-de-risco",
      "eventos",
      "nivel-formiga",
      "nivel-lobo",
      "nivel-harpia",
      "relatorio-elite",
      "elite-report",
      "reporte-elite",
      "elite-report-hi",
      "idioma",
      "banners-preview",
      "admin",
      "auth",
    ]);

    const articleAliasSegments = new Set(["articles", "insights"]);
    const routeLocaleFolder =
      urlLocale === "tl"
        ? firstPageSegment && (firstPageSegment === "artigos" || articleAliasSegments.has(firstPageSegment))
          ? "fil"
          : "tl"
        : urlLocale;

    if (firstPageSegment && localizedPageAliases[firstPageSegment]) {
      targetPath = `/${[routeLocaleFolder, localizedPageAliases[firstPageSegment], ...rest.slice(1)].join("/")}`;
    } else if (firstPageSegment && articleAliasSegments.has(firstPageSegment)) {
      targetPath = `/${[routeLocaleFolder === "tl" && firstSegment === "fil" ? "fil" : routeLocaleFolder, "artigos", ...rest.slice(1)].join("/")}`;
    } else if (rest.length === 1 && (firstPageSegment === "plataformas" || firstPageSegment === "canais-whatsapp")) {
      targetPath = `/${firstPageSegment}`;
    } else if (pathname === eliteReportPaths[urlLocale]) {
      // These report routes have dedicated localized entry points. Rewriting
      // /id/elite-report to the root silently switched the content to English.
      targetPath = null;
    } else if (firstPageSegment && rootHandledPages.has(firstPageSegment)) {
      targetPath = `/${rest.join("/")}`;
    } else if (firstSegment === "fil" && rest[0] !== "artigos" && !articleAliasSegments.has(rest[0] ?? "")) {
      targetPath = `/${["tl", ...rest].join("/")}`;
    }

    if (targetPath && targetPath !== request.nextUrl.pathname) {
      targetUrl.pathname = targetPath;
      return NextResponse.rewrite(targetUrl, {
        request: {
          headers: requestHeaders,
        },
      });
    }
  }

  let response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  // Cron handlers authenticate bearer tokens independently of browser sessions.
  if (isPublisherPath(pathname) || pathname.startsWith("/api/publisher/")) {
    response = await refreshPublisherSession(request, response);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)",
    "/api/publisher/:path*",
    "/api/cron/:path*",
  ],
};
