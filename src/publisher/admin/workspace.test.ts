import assert from "node:assert/strict";
import { test } from "node:test";
import { areaForPath, canOpenArea, type AdminFunction } from "./access";
import type { PublisherRole } from "../types";
import { ADMIN_QUICK_TASKS, adminWorkspaces, missingAdminWorkspaceDestinations, workspaceActiveHref } from "./workspace";

function urls(role: PublisherRole, view: AdminFunction | null) {
  return adminWorkspaces(role, view).flatMap(({ items }) => items.map(({ href }) => href));
}

test("every registered destination remains discoverable, with no repeated links", () => {
  assert.deepEqual(missingAdminWorkspaceDestinations(), []);
  const links = urls("admin", "equipe");
  assert.equal(new Set(links).size, links.length);
  assert.ok(links.includes("/admin/vi-administrador/regioes"));
  assert.ok(links.includes("/admin/select/traducoes"));
  assert.ok(links.includes("/admin/private/traducoes"));
});

test("only allowed areas appear for each team and preview role", () => {
  for (const role of ["admin", "editor"] as const) {
    for (const view of ["equipe", "socio", "lider", "afiliado"] as const) {
      for (const href of urls(role, view)) {
        const area = areaForPath(href);
        assert.ok(area && canOpenArea(area, view, role), href);
      }
    }
  }
  for (const href of ["/admin/usuarios", "/admin/partnership/societaria", "/admin/partnership/lastlink", "/admin/partnership/governanca", "/admin/vi-administrador"]) {
    assert.ok(!urls("editor", "equipe").includes(href), href);
  }
  assert.deepEqual(urls("admin", "afiliado").sort(), ["/admin/partnership", "/admin/partnership/minha-operacao"]);
  assert.ok(urls("editor", "socio").includes("/admin/relatorio-elite"));
});

test("author and reviewer retain the editorial shortcuts that they can use", () => {
  for (const role of ["author", "reviewer"] as const) {
    assert.deepEqual(urls(role, null), ["/admin/artigos", "/admin/artigos/novo", "/admin/agendamentos", "/admin/midia"]);
  }
});

test("nested detail links keep only the most specific workspace destination active", () => {
  assert.equal(workspaceActiveHref("/admin"), "/admin");
  assert.equal(workspaceActiveHref("/admin/artigos/novo"), "/admin/artigos/novo");
  assert.equal(workspaceActiveHref("/admin/artigos/fake"), "/admin/artigos");
  assert.equal(workspaceActiveHref("/admin/relatorio-elite/meses/2026-12"), "/admin/relatorio-elite");
  assert.equal(workspaceActiveHref("/admin/relatorio-elite/desempenho"), "/admin/relatorio-elite/desempenho");
  assert.equal(workspaceActiveHref("/admin/partnership/lastlink/id"), "/admin/partnership/lastlink");
});

test("WhatsApp registry has one navigation entry and is not a duplicated quick task", () => {
  const href = "/admin/partnership/whatsapp";
  const groups = adminWorkspaces("admin", "equipe");
  assert.deepEqual(groups.flatMap(({ items }) => items.filter((item) => item.href === href)), [
    { href, label: "Cadastro de canais e materiais" },
  ]);
  assert.ok(!ADMIN_QUICK_TASKS.some((item) => item.href === href));
  assert.equal(workspaceActiveHref(href), href);
  const research = groups.find(({ id }) => id === "research")!;
  assert.ok(research.items.some((item) => item.href === "/admin/relatorio-elite" && item.label === "Relatório Elite"));
  assert.ok(research.items.some((item) => item.href === "/admin/partnership/research" && item.label.includes("analistas")));
});
