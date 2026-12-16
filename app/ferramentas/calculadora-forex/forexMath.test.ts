import { strict as assert } from "node:assert";
import { test } from "node:test";
import { pipPerLot, modeledLot } from "./forexMath";

test("1 lot EUR/USD is 10 USD; same quote currency ignores conversion", () => {
  assert.equal(pipPerLot("EUR/USD", "USD", 0), 10);
  assert.equal(pipPerLot("EUR/USD", "BRL", 5.2), 52);
});
test("JPY pip size, inverse USD/JPY conversion and custom contract size", () => {
  assert.equal(pipPerLot("USD/JPY", "JPY", 0), 1000);
  assert.equal(pipPerLot("USD/JPY", "USD", 1 / 150), 1000 / 150);
  assert.equal(pipPerLot("EUR/JPY", "JPY", 0, 1_000), 10);
});
test("cross quote conversion and hypothetical risk size", () => {
  assert.equal(pipPerLot("EUR/GBP", "USD", 1.25), 12.5);
  assert.equal(modeledLot(1_000, 1, 50, 10), 0.02);
});
test("invalid data do not create synthetic values or divisions by zero", () => {
  assert.ok(Number.isNaN(pipPerLot("USD/JPY", "USD", 0)));
  assert.ok(Number.isNaN(pipPerLot("EUR/USD", "USD", 1, -1)));
  assert.ok(Number.isNaN(modeledLot(1000, 1, 0, 10)));
  assert.ok(Number.isNaN(modeledLot(1000, 101, 50, 10)));
});
