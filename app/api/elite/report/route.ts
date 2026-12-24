import { NextResponse } from "next/server";
import { loadPublicEliteHub } from "../../../../src/elite/loadPublicEliteHub";
import { projectEliteResearch } from "../../../../src/elite/reportPreview.mjs";

export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };

export async function GET() {
  try {
    const report = projectEliteResearch(await loadPublicEliteHub());
    return NextResponse.json(report, { status: report.source.state === "unavailable" ? 503 : 200, headers });
  } catch {
    return NextResponse.json({ schemaVersion: 1, source: { state: "unavailable", confirmedAt: null }, periods: [] }, { status: 503, headers });
  }
}
