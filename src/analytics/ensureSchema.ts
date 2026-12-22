import { cache } from "react";
import { runSqlMigrationFiles, VI_ANALYTICS_MIGRATION_FILES } from "../publisher/schema/runSqlMigrations";
import { resolvePostgresConnectionString } from "../publisher/schema/postgresConnection";
import { createPublisherServiceClient } from "../publisher/supabase/service";
import type { AnalyticsSchemaState } from "./admin/queries";

type ProbeState = AnalyticsSchemaState;

export type EnsureViAnalyticsResult =
  | { ok: true; state: AnalyticsSchemaState; installed: boolean }
  | { ok: false; error: string; state: ProbeState };

function knownSchemaGap(code: string | null | undefined): ProbeState {
  // Fail closed: permissions, network failures, timeouts and unknown errors
  // must not start a migration or be reported as a healthy schema.
  if (code === "PGRST205" || code === "42P01") return "missing";
  if (code === "PGRST202" || code === "42883" || code === "42703" || code === "PGRST204") return "partial";
  return "unavailable";
}

async function readViAnalyticsSchema(): Promise<ProbeState> {
  const admin = createPublisherServiceClient();
  if (!admin) return "unconfigured";
  try {
    const { error } = await admin.from("site_analytics_events")
      .select("id,country_code,region_id", { head: true }).limit(0);
    if (error) return knownSchemaGap(error.code);

    // Both functions use [p_from, p_to). Equal bounds prove execution ACL
    // and schema resolution without aggregating retained history.
    const bound = new Date(0).toISOString();
    const args = { p_from: bound, p_to: bound, p_limit: 1 };
    const [regions, clicks] = await Promise.all([
      admin.rpc("analytics_by_region", args),
      admin.rpc("analytics_top_clicks", args),
    ]);
    const states = [regions.error, clicks.error].filter(e => e != null)
      .map(e => knownSchemaGap(e.code));
    if (states.includes("unavailable")) return "unavailable";
    if (states.includes("missing")) return "missing";
    if (states.length) return "partial";
    return "ok";
  } catch {
    return "unavailable";
  }
}

export const probeViAnalyticsSchema = cache(readViAnalyticsSchema);

/** Installation is only requested from an explicit privileged route. */
export async function ensureViAnalyticsSchema(): Promise<EnsureViAnalyticsResult> {
  const before = await readViAnalyticsSchema();
  if (before === "ok") return { ok: true, state: "ok", installed: false };
  if (before === "unconfigured") {
    return { ok: false, error: "Supabase service role indisponível.", state: before };
  }
  if (before === "unavailable") {
    return { ok: false, error: "Não foi possível verificar o schema com segurança. Nenhuma migração foi executada.", state: before };
  }

  if (!resolvePostgresConnectionString()) {
    return {
      ok: false,
      error: "POSTGRES_URL não configurado, use o botão no admin ou rode o SQL manualmente.",
      state: before,
    };
  }

  const migrated = await runSqlMigrationFiles(VI_ANALYTICS_MIGRATION_FILES);
  if (!migrated.ok) return { ok: false, error: migrated.error, state: before };

  const after = await readViAnalyticsSchema();
  if (after === "ok") {
    return { ok: true, state: after, installed: true };
  }
  return { ok: false, error: "Migration aplicada mas o schema ainda incompleto.", state: after };
}
