import { NextResponse } from "next/server";
import { canManageCareers } from "../../../../src/careers/guard";
import { careersDb } from "../../../../src/careers/queries";
import { getPublisherSession } from "../../../../src/publisher/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { user, profile } = await getPublisherSession();
  if (!user || !profile) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const db = careersDb();
  if (!db) return NextResponse.json({ error: "unavailable" }, { status: 503 });
  const { data: recruiters } = await db.from("careers_recruiters").select("user_id");
  const ids = (recruiters ?? []).map((row) => row.user_id as string);
  if (!canManageCareers(profile.role, user.id, ids)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") ?? "").toLowerCase();
  const stage = url.searchParams.get("stage") ?? "";
  const { data: apps } = await db.from("careers_applications").select("protocol, stage, created_at, locale, candidate_id, job_id").limit(2000);
  const { data: people } = await db.from("careers_candidates").select("id, full_name, email, residence_country");
  const { data: jobs } = await db.from("careers_jobs").select("id, code");
  const lines = ["protocol,name,email,country,job,stage,locale,created_at"];
  for (const app of apps ?? []) {
    const person = (people ?? []).find((item) => item.id === app.candidate_id);
    const job = (jobs ?? []).find((item) => item.id === app.job_id);
    const name = person?.full_name ?? "";
    if (stage && app.stage !== stage) continue;
    if (q && !`${name} ${person?.email ?? ""} ${app.protocol}`.toLowerCase().includes(q)) continue;
    const cells = [app.protocol, name, person?.email ?? "", person?.residence_country ?? "", job?.code ?? "", app.stage, app.locale ?? "", app.created_at];
    lines.push(cells.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","));
  }
  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=candidaturas.csv",
    },
  });
}
