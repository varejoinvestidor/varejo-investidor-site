import { NextResponse, type NextRequest } from "next/server";
import { localeFromPublicPath, normalizeUrlLocaleSegment } from "./src/i18n/routing";
import { isSupportedLocale } from "./src/i18n/locales";
import { localeFromAcceptLanguage } from "./src/i18n/suggestLocale";
import { getEliteReportLocale } from "./src/data/eliteReportPaths";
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

function getLocaleFromRequest(request: NextRequest) {
  const firstSegment = request.nextUrl.pathname.split("/").filter(Boolean)[0];
  const urlLocale = normalizeUrlLocaleSegment(firstSegment);
  if (urlLocale) return urlLocale;
  if (!firstSegment) return "pt";
  const reportLocale = getEliteReportLocale(request.nextUrl.pathname);
  if (reportLocale) return reportLocale;
  const publicPathLocale = localeFromPublicPath(request.nextUrl.pathname);
  if (publicPathLocale) return publicPathLocale;

  // Keep the existing locale preference on private surfaces and the explicit picker.
  if (isPublisherPath(request.nextUrl.pathname) || request.nextUrl.pathname === "/idioma") {
    const saved = request.cookies.get("varejo_language")?.value ??
      request.cookies.get("language")?.value ?? request.cookies.get("varejo-investidor-locale")?.value;
    return isSupportedLocale(saved) ? saved : localeFromAcceptLanguage(request.headers.get("accept-language"));
  }

  // An unprefixed public URL represents the Portuguese version; the language picker
  // can still suggest a language independently when explicitly opened.
  return "pt";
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
