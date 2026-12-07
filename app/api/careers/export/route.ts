import { NextResponse } from "next/server";
import { canManageCareers } from "../../../../src/careers/guard";
import { careersDb } from "../../../../src/careers/queries";
import { applicationApplicant, recruiterCsvCell } from "../../../../src/careers/applicantSnapshot";
import { getPublisherSession } from "../../../../src/publisher/supabase/server";

export const dynamic = "force-dynamic";

function one<T>(relation: T | T[] | null | undefined): T | null {
  return Array.isArray(relation) ? relation[0] ?? null : relation ?? null;
}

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
  const { data: apps, error } = await db.from("careers_applications")
    .select("protocol, stage, created_at, locale, profile_snapshot, candidate:careers_candidates!careers_applications_candidate_id_fkey(full_name, email, residence_country, anonymized_at), job:careers_jobs!careers_applications_job_id_fkey(code)")
    .limit(2000);
  if (error) return NextResponse.json({ error: "unavailable" }, { status: 503 });
  const lines = ["protocol,name,email,country,job,stage,locale,created_at"];
  for (const app of apps ?? []) {
    const person = applicationApplicant(app.profile_snapshot, one(app.candidate));
    const name = person?.full_name ?? "";
    if (stage && app.stage !== stage) continue;
    if (q && !`${name} ${person?.email ?? ""} ${app.protocol}`.toLowerCase().includes(q)) continue;
    const cells = [app.protocol, name, person?.email ?? "", person?.residence_country ?? "", one(app.job)?.code ?? "", app.stage, app.locale ?? "", app.created_at];
    lines.push(cells.map(recruiterCsvCell).join(","));
  }
  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=candidaturas.csv",
      "Cache-Control": "private, no-store",
    },
  });
}
