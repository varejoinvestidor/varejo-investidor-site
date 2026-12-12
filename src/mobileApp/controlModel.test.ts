import assert from "node:assert/strict";
import { test } from "node:test";
import { adminWorkspaces } from "../publisher/admin/workspace";
import { accessDecision } from "../publisher/admin/access";
import { APP_ADMIN_PATH, APP_NOTICE_TEMPLATES, appFeedOrderFromSetting, orderAppFeed, validAppFeedOrder } from "./controlModel";

test("app settings allow only exactly three order options", () => {
  assert.equal(validAppFeedOrder("videos"), true);
  assert.equal(validAppFeedOrder("anything"), false);
  assert.equal(validAppFeedOrder({ order: "featured" }), false);
  assert.equal(appFeedOrderFromSetting({ order: "featured" }), "featured");
  assert.equal(appFeedOrderFromSetting({ order: "invalid" }), "latest");
});

test("feed controls are stable and never remove published items", () => {
  const rows = [{ id: 1, kind: "article" }, { id: 2, kind: "video", featured: true }, { id: 3, kind: "article", featured: true }, { id: 4, kind: "video" }];
  for (const [order, expected] of [["latest", [1, 2, 3, 4]], ["featured", [2, 3, 1, 4]], ["videos", [2, 4, 1, 3]]] as const) {
    assert.deepEqual(orderAppFeed(rows, order).map(({ id }) => id), expected);
  }
  assert.deepEqual(rows.map(({ id }) => id), [1, 2, 3, 4]);
});

test("the tool appears only for directors in the team view", () => {
  assert.equal(accessDecision(APP_ADMIN_PATH, "admin", "equipe").allowed, true);
  assert.equal(accessDecision(APP_ADMIN_PATH, "editor", "equipe").allowed, false);
  assert.equal(accessDecision(APP_ADMIN_PATH, "admin", "socio").allowed, false);
  assert.equal(adminWorkspaces("author", null).some((area) => area.items.some(({ href }) => href === APP_ADMIN_PATH)), false);
});

test("service-worker preview only allows templated signal and analysis notices", () => {
  assert.deepEqual(Object.keys(APP_NOTICE_TEMPLATES), ["analysis", "signal"]);
  assert.equal(APP_NOTICE_TEMPLATES.analysis.hash, "#artigos");
  assert.equal(APP_NOTICE_TEMPLATES.signal.hash, "#sinais");
});
