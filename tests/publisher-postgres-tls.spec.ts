import { expect, test } from "@playwright/test";
import { createPublisherPostgresClient } from "../src/publisher/schema/postgresConnection";

const envKeys = [
  "POSTGRES_URL_NON_POOLING", "POSTGRES_URL", "SUPABASE_DB_URL", "DATABASE_URL",
  "POSTGRES_PRISMA_URL", "POSTGRES_HOST", "POSTGRES_PORT", "POSTGRES_USER",
  "POSTGRES_PASSWORD", "POSTGRES_DATABASE", "SUPABASE_DB_CA_CERT", "NODE_TLS_REJECT_UNAUTHORIZED",
];
let original: Record<string, string | undefined>;

test.beforeEach(() => {
  original = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));
  for (const key of envKeys) delete process.env[key];
});

test.afterEach(() => {
  for (const [key, value] of Object.entries(original)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test("enforces authenticated TLS with or without URI options", () => {
  const options = [
    "", "sslmode=disable", "sslmode=no-verify", "sslmode=require&uselibpqcompat=true",
    "sslmode=verify-ca&sslrootcert=%2Fnonexistent.pem", "ssl=0&host=localhost",
  ];
  // Even a legacy environment setting cannot override this client's TLS config.
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
  for (const query of options) {
    process.env.POSTGRES_URL_NON_POOLING = `postgresql://user:p%40ss@db.example.test:6543/vi%2Ddb?${query}`;
    const client = createPublisherPostgresClient();
    expect(client).not.toBeNull();
    expect(client).toMatchObject({
      host: "db.example.test", port: 6543, user: "user", database: "vi-db",
      ssl: { rejectUnauthorized: true },
    });
  }
  expect(process.env.NODE_TLS_REJECT_UNAUTHORIZED).toBe("0");
});

test("uses a project CA and supports component-based connection settings", () => {
  process.env.POSTGRES_HOST = "[::1]";
  process.env.POSTGRES_USER = "test";
  process.env.POSTGRES_PASSWORD = "test-pw";
  process.env.POSTGRES_DATABASE = "local";
  process.env.SUPABASE_DB_CA_CERT = "first line\\nsecond line";

  expect(createPublisherPostgresClient()).toMatchObject({
    host: "::1", port: 5432, ssl: { rejectUnauthorized: true, ca: "first line\nsecond line" },
  });
  expect(process.env.NODE_TLS_REJECT_UNAUTHORIZED).toBeUndefined();
});

test("does not create a client for missing or malformed connection settings", () => {
  expect(createPublisherPostgresClient()).toBeNull();
  process.env.POSTGRES_URL_NON_POOLING = "https://db.example.test/vi-db";
  process.env.POSTGRES_URL = "postgresql://user:bad%xx@db.example.test/vi-db";
  expect(createPublisherPostgresClient()).toBeNull();
});
