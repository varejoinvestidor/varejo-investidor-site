import test from "node:test";
import assert from "node:assert/strict";
import { getTreasuryPilot, treasuryScenario } from "./treasuryPilot";

const pt = "patrimonio-10-milhoes-caixa-90-dias";
const fr = "un-patrimoine-de-10-millions-de-r-une-tresorerie-de-90-jours";
const text = (text: string) => ({ type: "text", text });
const p = (s: string) => ({ type: "paragraph", content: [text(s)] });
const h = (s: string) => ({ type: "heading", content: [text(s)] });
const table = (rows: string[][]) => ({ type: "table", content: rows.map((row) => ({
  type: "tableRow", content: row.map((s) => ({ type: "tableCell", content: [p(s)] })),
})) });
const sample = (language: "pt" | "fr" = "pt") => {
  const isFr = language === "fr";
  const price = (n: number) => (n < 0 ? "−" : "") + (isFr ? `${Math.abs(n)}\u00a0000\u00a0R$` : `R$ ${Math.abs(n)} mil`);
  const day = (n: number) => `${isFr ? "Jour" : "Dia"} ${n}`;
  return { type: "doc", content: [
    h("2. Saldo"), table([
      ["Data", "Saída", "Saldo"], ["Hoje", "—", price(300)],
      [day(30), price(180), price(120)], [day(60), price(140), price(-20)], [day(90), price(300), price(-320)],
    ]),
    h("3.\u00a0Dividendo"), table([
      [`Dividendo ${price(400)}`, "Primeiro déficit", "Dia 90"],
      [isFr ? "Reçue le 45e\u00a0jour" : "Recebida no dia 45", "Nenhum", price(80)],
      [day(75), day(60), price(80)], [day(90), day(60), price(-320)],
    ]),
    h("4. Venda"), h(isFr ? "🐺 Poursuivez votre lecture sur le Canal Lobo" : "🐺 Continue a leitura no Canal Lobo"),
  ] };
};

test("three published scenario outcomes retain BRL and all six milestone dates", () => {
  const onTime = treasuryScenario("onTime"), late = treasuryScenario("late"), missing = treasuryScenario("missing");
  assert.equal(onTime.firstDeficit, null);
  assert.deepEqual(late.firstDeficit, { day: 60, balance: -20_000 });
  assert.equal(late.duration, 15);
  assert.deepEqual(missing.firstDeficit, late.firstDeficit);
  assert.equal(missing.duration, null);
  assert.deepEqual([onTime.ending, late.ending, missing.ending], [80_000, 80_000, -320_000]);
  assert.deepEqual(onTime.rows.map((r) => r.day), [0, 30, 45, 60, 75, 90]);
  assert.equal(onTime.rows.find((r) => r.day === 45)?.balance, 520_000);
});
test("pilot finds both localized published patterns and article-only reading paths", () => {
  const p0 = getTreasuryPilot("pt", pt, sample());
  assert.ok(p0); assert.equal(p0.beforeHeading, "4. Venda"); assert.equal(p0.related.length, 1);
  assert.equal(p0.related[0].href, "/artigos/a-arquitetura-de-um-multi-family-office");
  assert.match(p0.beforeCtaHeading ?? "", /Canal Lobo/);
  const f = getTreasuryPilot("fr", fr, sample("fr"));
  assert.ok(f); assert.equal(f.related.length, 2);
  assert.ok(f.related.every((x) => x.href.startsWith("/fr/artigos/")));
});
test("missing section, locale, slug or changed published amounts fail closed without mutating the article", () => {
  const doc = sample();
  const before = structuredClone(doc);
  assert.equal(getTreasuryPilot("en", pt, doc), null);
  assert.equal(getTreasuryPilot("pt", fr, doc), null);
  assert.equal(getTreasuryPilot("pt", pt, { type: "doc" }), null);
  assert.notEqual(getTreasuryPilot("pt", pt, doc), null);
  assert.deepEqual(doc, before);
  doc.content.splice(3, 1, table([["Dividendo R$ 399 mil"]]));
  assert.equal(getTreasuryPilot("pt", pt, doc), null);
});
