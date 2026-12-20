import assert from "node:assert/strict";
import test from "node:test";
import { canAccessPartnershipRestricted, canEditArticle, canManageUsers, canPublish } from "../src/publisher/permissions";
import { effectiveAdminFunction } from "../src/publisher/admin/access";
import type { PublisherRole } from "../src/publisher/types";

const cases: Array<[PublisherRole, boolean, boolean, boolean, boolean, boolean]> = [
  ["admin", true, true, true, true, true],
  ["editor", true, true, true, false, false],
  ["reviewer", true, true, false, false, false],
  ["author", true, false, false, false, false],
];

for (const [role, own, other, publish, exportLastlink, manageUsers] of cases) {
  test(`real role permissions: ${role}`, () => {
    assert.equal(canEditArticle(role, "me", "me"), own);
    assert.equal(canEditArticle(role, "another", "me"), other);
    assert.equal(canPublish(role), publish);
    assert.equal(canAccessPartnershipRestricted(role), exportLastlink);
    assert.equal(canManageUsers(role), manageUsers);
  });
}

test("preview does not assign a staff function to author or reviewer", () => {
  for (const preview of ["equipe", "socio", "lider", "afiliado", "invalid"]) {
    assert.equal(effectiveAdminFunction("author", preview), null);
    assert.equal(effectiveAdminFunction("reviewer", preview), null);
  }
});
