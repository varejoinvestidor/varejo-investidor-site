import pg from "pg";

function isUsablePostgresUrl(url?: string | null): url is string {
  const value = url?.trim();
  if (!value) return false;
  if (value.includes("[SENSITIVE]") || /placeholder|changeme/i.test(value)) return false;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "postgres:" && parsed.protocol !== "postgresql:") return false;
    const host = parsed.hostname?.toLowerCase() ?? "";
    if (!host || host === "base" || /[/%\\]/.test(host)) return false;
    // Validate percent encoding before using this candidate.
    decodeURIComponent(parsed.username);
    decodeURIComponent(parsed.password);
    decodeURIComponent(parsed.pathname);
    return true;
  } catch {
    return false;
  }
}

/** Monta URI a partir das variáveis que a integração Supabase/Vercel costuma expor. */
export function resolvePostgresConnectionString(): string | null {
  const ordered = [
    process.env.POSTGRES_URL_NON_POOLING,
    process.env.POSTGRES_URL,
    process.env.SUPABASE_DB_URL,
    process.env.DATABASE_URL,
    process.env.POSTGRES_PRISMA_URL,
  ];
  for (const candidate of ordered) {
    if (isUsablePostgresUrl(candidate)) return candidate.trim();
  }

  const host = process.env.POSTGRES_HOST?.trim();
  const user = process.env.POSTGRES_USER?.trim();
  const password = process.env.POSTGRES_PASSWORD?.trim();
  const database = process.env.POSTGRES_DATABASE?.trim();
  if (!host || !user || !password || !database) return null;
  if (host === "base" || password.includes("[SENSITIVE]")) return null;

  const port = process.env.POSTGRES_PORT?.trim() || "5432";
  const fallback = `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${encodeURIComponent(database)}`;
  return isUsablePostgresUrl(fallback) ? fallback : null;
}

/** Never let URI SSL parameters override certificate and hostname verification. */
export function createPublisherPostgresClient(): pg.Client | null {
  const connectionString = resolvePostgresConnectionString();
  if (!connectionString) return null;

  const parsed = new URL(connectionString);
  const ca = process.env.SUPABASE_DB_CA_CERT?.replace(/\\n/g, "\n").trim();
  // Pass the connection fields directly: pg lets URI sslmode/sslrootcert replace ssl.
  return new pg.Client({
    host: parsed.hostname.replace(/^\[(.+)\]$/, "$1"),
    port: parsed.port ? Number(parsed.port) : 5432,
    user: decodeURIComponent(parsed.username) || undefined,
    password: decodeURIComponent(parsed.password) || undefined,
    database: decodeURIComponent(parsed.pathname.slice(1)) || undefined,
    application_name: parsed.searchParams.get("application_name") ?? undefined,
    ssl: { rejectUnauthorized: true, ...(ca ? { ca } : {}) },
  });
}

export function postgresConnectionHint(): string {
  return "Defina POSTGRES_URL_NON_POOLING (Supabase → Settings → Database → Connection string, modo Direct) na Vercel, ou cole o SQL em Supabase → SQL Editor.";
}
