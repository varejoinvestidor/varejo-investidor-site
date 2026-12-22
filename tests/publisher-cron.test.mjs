// Run with: node --test tests/publisher-cron.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("../app/api/cron/publish-scheduled/route.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
}).outputText;

function loadRoute(deps) {
  const exports = {};
  const modules = {
    "next/cache": { revalidateTag: deps.revalidateTag },
    "next/server": { NextResponse: deps.NextResponse },
    "../../../../src/publisher/public/catalog-cache-policy": { PUBLISHER_CATALOG_TAG: deps.tag },
    "../../../../src/publisher/supabase/service": { createPublisherServiceClient: deps.createPublisherServiceClient },
    "../../../../src/publisher/security/cronAuth": { assertCronBearer: deps.assertCronBearer },
  };
  runInNewContext(compiled, { exports, require: name => {
    if (!Object.hasOwn(modules, name)) throw new Error("Unexpected import: " + name);
    return modules[name];
  }, process: deps.process });
  return exports.GET;
}

function createHarness(loadRoute, rows, options = {}) {
  const state = new Map(rows.map(row => [row.id, { ...row }]));
  const logs = [];
  let reads = 0, invalidations = 0;
  const project = row => ({ id: row.id, slug: row.slug });
  const due = (row, filters) => filters.every(([column, op, value]) =>
    op === "eq" ? row[column] === value
      : op === "in" ? value.includes(row[column])
      : row[column] !== null && row[column] <= value);
  const client = { from(table) {
    if (table === "activity_logs") return { async insert(items) { logs.push(...items); } };
    let update, returning = false;
    const filters = [];
    return {
      select() { returning = true; return this; },
      update(values) { update = values; return this; },
      in(column, values) { filters.push([column, "in", values]); return this; },
      eq(column, value) { filters.push([column, "eq", value]); return this; },
      lte(column, value) { filters.push([column, "lte", value]); return this; },
      then(resolve, reject) {
        return Promise.resolve().then(async () => {
          if (!update) {
            const candidates = [...state.values()].filter(row => due(row, filters)).map(project);
            reads += 1;
            await options.beforeUpdate?.(reads, state);
            return { data: candidates, error: null };
          }
          if (options.rejectUpdate) return { data: null, error: { message: "mock update failure" } };
          const updated = [];
          for (const row of state.values()) if (due(row, filters)) {
            Object.assign(row, update);
            updated.push(project(row));
          }
          return { data: returning ? updated : null, error: null };
        }).then(resolve, reject);
      },
    };
  } };
  const GET = loadRoute({
    tag: "test-publisher",
    revalidateTag: () => { invalidations += 1; },
    NextResponse: { json: (body, init) => ({ body, status: init?.status ?? 200 }) },
    createPublisherServiceClient: () => client,
    assertCronBearer: request => request.authorized,
    process: { env: { CRON_SECRET: "test-secret" } },
  });
  return { run: (authorized = true) => GET({ authorized }), state, logs, invalidations: () => invalidations };
}

const ready = { id: "a", slug: "artigo", status: "scheduled", scheduled_at: "2020-01-01T00:00:00.000Z" };
const future = "2120-01-01T00:00:00.000Z";

const scenarios = [
  ["concurrent callers count, log and invalidate only the winner", async (load, a) => {
    let release;
    const bothSelected = new Promise(resolve => { release = resolve; });
    const h = createHarness(load, [ready], { beforeUpdate(reads) {
      if (reads === 2) release();
      return bothSelected;
    } });
    const result = await Promise.all([h.run(), h.run()]);
    a.equal(result.map(x => x.body.published).sort().join(","), "0,1");
    a.equal(h.logs.length, 1);
    a.equal(h.invalidations(), 1);
  }],
  ["draft cancellation after selection is not overwritten", async (load, a) => {
    const h = createHarness(load, [ready], { beforeUpdate(_, state) { state.get("a").status = "draft"; } });
    a.equal((await h.run()).body.published, 0);
    a.equal(h.state.get("a").status, "draft");
    a.equal(h.logs.length, 0);
  }],
  ["rescheduling past selection to the future is preserved", async (load, a) => {
    const h = createHarness(load, [ready], { beforeUpdate(_, state) { state.get("a").scheduled_at = future; } });
    a.equal((await h.run()).body.published, 0);
    a.equal(h.state.get("a").scheduled_at, future);
  }],
  ["only returned rows count and appear in slugs and audit log", async (load, a) => {
    const b = { ...ready, id: "b", slug: "outro-artigo" };
    const h = createHarness(load, [ready, b], { beforeUpdate(_, state) { state.get("a").status = "draft"; } });
    const result = await h.run();
    a.equal(result.body.published, 1);
    a.equal(result.body.slugs.join(","), "outro-artigo");
    a.equal(h.logs.map(x => x.entity_id).join(","), "b");
  }],
  ["future-only snapshot stays empty without cache changes", async (load, a) => {
    const h = createHarness(load, [{ ...ready, scheduled_at: future }]);
    a.equal((await h.run()).body.published, 0);
    a.equal(h.invalidations(), 0);
  }],
  ["a failed update does not log or invalidate and returns 500", async (load, a) => {
    const h = createHarness(load, [ready], { rejectUpdate: true });
    a.equal((await h.run()).status, 500);
    a.equal(h.logs.length, 0);
    a.equal(h.invalidations(), 0);
  }],
  ["unauthorized caller does not update the queue", async (load, a) => {
    const h = createHarness(load, [ready]);
    a.equal((await h.run(false)).status, 401);
    a.equal(h.state.get("a").status, "scheduled");
  }],
];

for (const [name, scenario] of scenarios) test(name, () => scenario(loadRoute, assert));
