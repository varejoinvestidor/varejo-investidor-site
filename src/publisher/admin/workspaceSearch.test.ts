import assert from "node:assert/strict";
import { test } from "node:test";
import { adminWorkspaces } from "./workspace";
import { searchAdminDestinations } from "./workspaceSearch";

test("search is case and accent insensitive, with optional category", () => {
  const exact = searchAdminDestinations("admin", "equipe", "TRADUCOES private");
  assert.deepEqual(exact.map(({ href }) => href), ["/admin/private/traducoes"]);
  assert.ok(searchAdminDestinations("admin", "equipe", "relatorio", "research").every(({ groupId }) => groupId === "research"));
  assert.equal(searchAdminDestinations("admin", "equipe", "no-match-xyz").length, 0);
});
test("search can only return the caller's filtered destinations", () => {
  for (const [role, view] of [["admin","equipe"],["admin","afiliado"],["editor","lider"],["author",null]] as const) {
    const allowed = adminWorkspaces(role,view).flatMap(({items}) => items.map(({href}) => href));
    assert.deepEqual(searchAdminDestinations(role,view,"").map(({href}) => href), allowed);
  }
  assert.deepEqual(searchAdminDestinations("admin","afiliado","lastlink"), []);
  assert.deepEqual(searchAdminDestinations("author",null,"","analytics"), []);
});
