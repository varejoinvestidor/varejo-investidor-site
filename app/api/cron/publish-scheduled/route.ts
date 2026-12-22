import { revalidateTag } from "next/cache";
import { PUBLISHER_CATALOG_TAG } from "../../../../src/publisher/public/catalog-cache-policy";
import { NextResponse } from "next/server";
import { createPublisherServiceClient } from "../../../../src/publisher/supabase/service";
import { assertCronBearer } from "../../../../src/publisher/security/cronAuth";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  if (!process.env.CRON_SECRET?.trim()) {
    return NextResponse.json({ ok: false, error: "CRON_SECRET not configured" }, { status: 503 });
  }
  if (!assertCronBearer(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createPublisherServiceClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "Supabase service client unavailable" }, { status: 503 });
  }

  const now = new Date().toISOString();

  const { data: due, error: selectError } = await supabase
    .from("articles")
    .select("id, slug")
    .eq("status", "scheduled")
    .lte("scheduled_at", now);

  if (selectError) {
    return NextResponse.json({ ok: false, error: selectError.message }, { status: 500 });
  }

  const ids = (due ?? []).map((row) => row.id);
  if (!ids.length) {
    return NextResponse.json({ ok: true, published: 0 });
  }

  const { data: publishedRows, error: updateError } = await supabase
    .from("articles")
    .update({
      status: "published",
      published_at: now,
      scheduled_at: null,
    })
    .in("id", ids)
    // The selection above is only a candidate snapshot: recheck eligibility at write time.
    .eq("status", "scheduled")
    .lte("scheduled_at", now)
    .select("id, slug");

  if (updateError) {
    return NextResponse.json({ ok: false, error: updateError.message }, { status: 500 });
  }

  const published = publishedRows ?? [];
  if (!published.length) {
    return NextResponse.json({ ok: true, published: 0 });
  }

  revalidateTag(PUBLISHER_CATALOG_TAG);

  await supabase.from("activity_logs").insert(
    published.map(({ id }) => ({
      action: "article.cron_published",
      entity_type: "article",
      entity_id: id,
      metadata: { published_at: now },
    })),
  );

  return NextResponse.json({ ok: true, published: published.length, slugs: published.map((d) => d.slug) });
}
