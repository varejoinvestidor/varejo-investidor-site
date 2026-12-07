import { NextResponse } from "next/server";
import { RESUME_BUCKET } from "../../../../src/careers/catalog";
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
  const path = new URL(request.url).searchParams.get("path") ?? "";
  if (path.length > 300 || (!path.startsWith("resumes/") && !path.startsWith("talent/"))) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const table = path.startsWith("resumes/") ? "careers_applications" : "careers_talent_pool";
  const { data: reference, error: readError } = await db.from(table).select("id").eq("resume_path", path).limit(1).maybeSingle();
  if (readError || !reference) return NextResponse.json({ error: "missing" }, { status: 404 });
  const { data, error } = await db.storage.from(RESUME_BUCKET).createSignedUrl(path, 60, { download: true });
  if (error || !data?.signedUrl) return NextResponse.json({ error: "missing" }, { status: 404 });
  return NextResponse.redirect(data.signedUrl, { headers: { "Cache-Control": "private, no-store" } });
}
