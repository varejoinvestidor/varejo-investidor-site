import { NextResponse } from "next/server";
import { absoluteSiteUrl } from "../../../../src/config/site";
import { loadPublicEliteHub } from "../../../../src/elite/loadPublicEliteHub";
import { appPublicEliteDto, appEliteCacheSeconds } from "../../../../src/elite/appPublicEliteDto";
import { monthlyReportHref } from "../../../../src/elite/monthlyReportLink";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const isAppV1 = new URL(request.url).searchParams.get("view") === "app-v1";
  const data = await loadPublicEliteHub();
  const current = data.source.state === "current";
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "public, max-age=0, must-revalidate",
    "Vercel-CDN-Cache-Control": current ? "public, s-maxage=60" : "no-store",
  };
  const monthly = data.monthly.map((m) => ({
    year: m.year, month: m.month, monthIndex: m.monthIndex,
    signals: m.signals, result: m.result, pips: m.pips, status: m.status,
    url: absoluteSiteUrl(monthlyReportHref(m.month, m.year)),
  }));
  const aggregate = {
    locale: "pt-BR", source: data.source, archivedAt: data.archivedAt ?? null,
    stats: data.stats ?? null, monthly, url: absoluteSiteUrl("/sinais"),
  };
  const status = data.source.state === "unavailable" ? 503 : 200;
  if (isAppV1) {
    const seconds = appEliteCacheSeconds(data.source);
    // Re-evaluate freshness after loading/mapping instead of serializing an expired active list.
    const appData = !seconds && current
      ? { ...data, source: { state: "snapshot" as const, confirmedAt: data.source.confirmedAt! } }
      : data;
    return NextResponse.json({
      ...aggregate, source: appData.source, ...appPublicEliteDto(appData),
    }, { status, headers: {
      ...headers,
      "Cache-Control": seconds ? headers["Cache-Control"] : "no-store",
      "Vercel-CDN-Cache-Control": seconds ? `public, s-maxage=${seconds}` : "no-store",
    } });
  }
  // Exposure is limited to public aggregates. No operations, entry/alvo/stop,
  // admin/session identifiers, or other user/payment data is serialized.
  return NextResponse.json(aggregate, { headers, status });
}
