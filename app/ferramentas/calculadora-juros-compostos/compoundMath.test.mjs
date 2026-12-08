import assert from "node:assert/strict";
import test from "node:test";
import { calculateYear, monthlyEffectiveRate, monthlyFactors, realAnnualRate, retirementPlan, safeAnnualPercent, safeInflationPercent } from "./compoundMath.ts";

const close = (actual, expected, margin = 0.00000001) =>
  assert.ok(Math.abs(actual - expected) <= margin, `${actual} != ${expected}`);

test("effective annual and monthly rates round-trip", () => {
  for (const annual of [0.12682503013196977, 0, -0.30, 1e-12, -0.99]) {
    close((1 + monthlyEffectiveRate(annual)) ** 12 - 1, annual);
  }
});

test("zero rates yield exactly the contributed amount with either timing", () => {
  for (const timing of ["end", "start"]) {
    assert.deepEqual(calculateYear(10_000, 1_000, 0, 0, 1, timing), {
      year: 1, totalContributed: 22_000, simpleFinal: 22_000, compoundFinal: 22_000, realFinal: 22_000,
    });
  }
});

test("monthly due and ordinary formulas match a cash-flow recurrence", () => {
  const monthly = 0.01;
  const annual = 1.01 ** 12 - 1;
  for (const timing of ["end", "start"]) {
    let balance = 1000;
    for (let m = 0; m < 12; m += 1) balance = timing === "start" ? (balance + 100) * (1 + monthly) : balance * (1 + monthly) + 100;
    close(calculateYear(1000, 100, annual, 0.04, 1, timing).compoundFinal, balance);
  }
  close(monthlyFactors(annual, 12, "start").annuity, monthlyFactors(annual, 12, "end").annuity * 1.01);
});

test("a negative market return penalizes contributions exposed longer; deflation raises purchasing power", () => {
  const start = calculateYear(1000, 100, -0.12, -0.03, 1, "start");
  const end = calculateYear(1000, 100, -0.12, -0.03, 1, "end");
  assert.ok(start.compoundFinal < end.compoundFinal);
  close(end.realFinal, end.compoundFinal / 0.97);
  close(end.simpleFinal, 2080);
  close(realAnnualRate(0.08, 0.04), 0.038461538461538464);
});

test("at zero real yield no positive income preserves principal; finite withdrawals may still work", () => {
  const p = retirementPlan(1200, 100, 0.04, 0.04, 1);
  assert.equal(p.yieldOnly, 0);
  assert.equal(p.yieldOnlyRequired, null);
  assert.equal(p.drawdownRequired, 1200);
  assert.equal(p.preservesCapital, false);
  assert.equal(p.durationMonths, 12);
  assert.equal(p.lastsHorizon, true);
  assert.equal(p.capitalEndsYear, 1);
  assert.deepEqual(p.rows, [{year: 0, wealth: 1200}, {year: 1, wealth: 0}]);
});

test("negative real yield is retained with finite drawdown, not replaced by an artificial profit", () => {
  const p = retirementPlan(1200, 100, -0.04, 0.02, 1);
  assert.ok(p.monthlyRate < 0);
  assert.equal(p.yieldOnly, 0);
  assert.equal(p.yieldOnlyRequired, null);
  assert.ok(p.drawdownRequired > 1200);
  assert.ok(p.durationMonths < 12);
  assert.equal(p.lastsHorizon, false);
  assert.equal(p.rows[1].wealth, 0);
});

test("preservation uses effective real monthly yield, including exact and exceeded amounts", () => {
  const annual = 1.01 ** 12 - 1;
  const sustainable = retirementPlan(200_000, 1_000, annual, 0, 30);
  close(sustainable.yieldOnly, 2000);
  close(sustainable.yieldOnlyRequired, 100_000);
  assert.equal(sustainable.durationMonths, Infinity);
  assert.equal(sustainable.capitalEndsYear, null);
  assert.equal(sustainable.preservesCapital, true);
  const notSustainable = retirementPlan(200_000, 2500, annual, 0, 30);
  assert.ok(Number.isFinite(notSustainable.durationMonths));
  assert.equal(notSustainable.preservesCapital, false);
  assert.equal(retirementPlan(0, 100, annual, 0, 30).capitalEndsYear, 0);
});

test("guarded extreme rates stay finite and zero withdrawals require zero capital", () => {
  const annual = safeAnnualPercent(-10000) / 100;
  const inflation = safeInflationPercent(10000) / 100;
  for (const value of Object.values(calculateYear(1e12, 1e12, annual, inflation, 100))) {
    assert.ok(Number.isFinite(value));
  }
  assert.ok(Number.isFinite(retirementPlan(1e12, 1e12, annual, inflation, 100).drawdownRequired));
  assert.equal(retirementPlan(1e12, 0, annual, inflation, 100).drawdownRequired, 0);
});
