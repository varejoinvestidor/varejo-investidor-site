import { NextResponse } from "next/server";
import { loadGlobalPanelHistory } from "../../../../../src/data/loadGlobalPanelHistory";

export const dynamic = "force-dynamic";

function fail(status: number, error: string) {
  return NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const countries = [...params.getAll("pais"), ...params.getAll("country")];
  if (countries.length !== 1 || Array.from(params.keys()).length !== 1 || !/^[A-Z]{3}$/.test(countries[0])) {
    return fail(400, "invalid_country");
  }

  const result = await loadGlobalPanelHistory(countries[0]);
  if (result.status === "missing-country") return fail(404, "country_not_found");
  if (result.status === "invalid-country") return fail(400, "invalid_country");
  if (result.status !== "ok") return fail(503, "history_unavailable");

  // Keep revalidation in the normalized, per-country data cache, not a separate CDN cache.
  return NextResponse.json(result.history, {
    headers: { "Cache-Control": "public, max-age=300" },
  });
}
