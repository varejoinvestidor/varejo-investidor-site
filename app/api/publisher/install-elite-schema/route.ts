import { NextResponse } from "next/server";
import { ELITE_MIGRATION_FILES, runSqlMigrationFiles } from "../../../../src/publisher/schema/runSqlMigrations";
import { createPublisherPostgresClient } from "../../../../src/publisher/schema/postgresConnection";
import { assertCronBearer } from "../../../../src/publisher/security/cronAuth";
import { getPublisherSession } from "../../../../src/publisher/supabase/server";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

async function authorized(request: Request) {
  if (assertCronBearer(request)) return true;
  const { user, profile } = await getPublisherSession();
  return Boolean(user) && profile?.role === "admin";
}

/** Aplica migrations Elite + recarrega cache PostgREST (CRON_SECRET ou sessão de administrador). */
export async function POST(request: Request) {
  if (!(await authorized(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const migrated = await runSqlMigrationFiles(ELITE_MIGRATION_FILES);
  if (!migrated.ok) {
    return NextResponse.json({ error: migrated.error }, { status: migrated.error.includes("POSTGRES") ? 503 : 500 });
  }

  const client = createPublisherPostgresClient();
  let tables = { elite_operations: null as string | null, elite_monthly_reports: null as string | null };

  if (client) {
    try {
      await client.connect();
      const { rows } = await client.query(
        "select to_regclass('public.elite_operations')::text as elite_operations, to_regclass('public.elite_monthly_reports')::text as elite_monthly_reports",
      );
      tables = rows[0] ?? tables;
    } finally {
      await client.end().catch(() => undefined);
    }
  }

  return NextResponse.json({ ok: true, tables });
}
