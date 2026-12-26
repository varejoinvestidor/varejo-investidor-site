import { NextResponse, type NextRequest } from "next/server";
import { localeFromPublicPath, normalizeUrlLocaleSegment } from "./src/i18n/routing";
import { isLimitedWebsiteLocale, isLimitedWebsitePath, isSupportedLocale } from "./src/i18n/locales";
import { localeFromAcceptLanguage } from "./src/i18n/suggestLocale";
import { eliteReportPaths, getEliteReportLocale } from "./src/data/eliteReportPaths";
import { refreshPublisherSession } from "./src/publisher/supabase/middleware";

function canonicalPublicRedirect(pathname: string) {
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/afiliado") ||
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
    mercados: "forex",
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
  const segment = parts[pageIndex]?.toLowerCase() ?? "";
  // The localized admin alias must not bypass the root session middleware.
  if(locale && segment==="admin") return "/"+parts.slice(1).join("/");
  if (locale && parts.length === 2 && ["relatorio-elite", "elite-report", "reporte-elite", "elite-report-hi"].includes(segment)) {
    // The new locale pages are standalone, public informational shells only.
    if (isLimitedWebsiteLocale(locale)) return null;
    const target = eliteReportPaths[locale];
    return target === pathname ? null : target;
  }
  if (locale && parts.length === 2 && segment === "tools") return `/${parts[0]}/ferramentas`;
  if (locale && locale !== "pt" && parts.length === 3 && segment === "plataformas") return `/${parts[0]}/platforms/${parts[2]}`;
  if (locale && ["calculadora-de-risco", "ferramentas"].includes(segment)) {
    const tool = segment === "calculadora-de-risco" ? segment : parts[pageIndex + 1];
    if (tool === "calculadora-de-risco" || tool === "lote-correto-forex") return `/${parts[0]}/ferramentas/calculadora-forex`;
  }
  const alias = aliases[segment];
  if (alias === undefined) return null;
  const next = [...parts];
  if (alias) next[pageIndex] = alias;
  else next.splice(pageIndex, 1);
  const target = `/${next.join("/")}`.replace(/\/$/, "") || "/";
  return target === pathname ? null : target;
}

function isAdminPath(pathname: string) {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

function isPublisherPath(pathname: string) {
  return isAdminPath(pathname) || pathname === "/afiliado" || pathname.startsWith("/afiliado/") || pathname.startsWith("/auth/");
}

function getLocaleFromRequest(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const [firstSegment, secondSegment] = pathname.split("/").filter(Boolean);
  const urlLocale = normalizeUrlLocaleSegment(firstSegment);
  // Admin is written in Brazilian Portuguese, even under a localized alias.
  if (isAdminPath(pathname) || pathname === "/afiliado" || pathname.startsWith("/afiliado/") || (urlLocale && secondSegment === "admin")) return "pt";
  if (urlLocale) return urlLocale;
  if (!firstSegment) return "pt";
  const reportLocale = getEliteReportLocale(request.nextUrl.pathname);
  if (reportLocale) return reportLocale;
  const publicPathLocale = localeFromPublicPath(request.nextUrl.pathname);
  if (publicPathLocale) return publicPathLocale;

  // Private surfaces may use a saved language. Public metadata follows the URL.
  if (isPublisherPath(request.nextUrl.pathname)) {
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

  const [prefix, ...segments] = pathname.split("/").filter(Boolean);
  const candidate = normalizeUrlLocaleSegment(prefix);
  const canonicalRedirect = canonicalPublicRedirect(pathname);
  if (isLimitedWebsiteLocale(candidate)) {
    const section = segments[0]?.toLowerCase();
    const pathnameInLocale = section === "home" && segments.length === 1 ? "/" :
      "/" + (section === "articles" || section === "insights"
        ? ["artigos", ...segments.slice(1)] : segments).join("/");
    const localizedCanonical = canonicalRedirect?.startsWith(`/${candidate}/`)
      ? canonicalRedirect.slice(candidate.length + 1)
      : canonicalRedirect === `/${candidate}` ? "/" : undefined;
    if (!isLimitedWebsitePath(localizedCanonical ?? pathnameInLocale, candidate)) {
      return new NextResponse(null, { status: 404 });
    }
  }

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

  if (urlLocale && !isLimitedWebsiteLocale(urlLocale)) {
    const rest = parts.slice(1);
    const firstPageSegment = rest[0]?.toLowerCase();
    const targetUrl = request.nextUrl.clone();
    let targetPath: string | null = null;

    const localizedPageAliases: Record<string, string> = {
      sinais: "signals",
      educacao: "education",
      servicos: "services",
    };

    const rootHandledPages = new Set([
      "select",
      "private",
      "sobre",
      "partners",
      "careers",
      "ferramentas",
      "mesa-proprietaria",
      "calculadora-de-risco",
      "eventos",
      "nivel-formiga",
      "nivel-lobo",
      "nivel-harpia",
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
    } else if (rest.length === 1 && firstPageSegment === "select" && firstSegment === urlLocale && ["id", "th", "vi", "zh", "tl", "bn", "ar", "he"].includes(urlLocale)) {
      // These Select editions have explicit locale routes and native metadata.
      targetPath = null;
    } else if (rest.length === 1 && firstPageSegment === "nivel-harpia" &&
      firstSegment === urlLocale && ["fr", "de", "it"].includes(urlLocale)) {
      // Native Harpia routes preserve their locale and canonical metadata even without a rewrite.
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
