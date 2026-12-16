import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizePortfolio,parsePortfolioAmount,parsePortfolioRate } from "./portfolioMath";
test("monetary input respects PT and EN decimal and thousands separators",()=>{
  assert.equal(parsePortfolioAmount("1.000","pt"),1000);
  assert.equal(parsePortfolioAmount("1.000","en"),1);
  assert.equal(parsePortfolioAmount("1,000","en"),1000);
  assert.equal(parsePortfolioAmount("1,000","pt"),1);
  assert.equal(parsePortfolioAmount("R$ 1.234,56","pt"),1234.56);
  assert.equal(parsePortfolioAmount("$1,234.56","en"),1234.56);
  assert.equal(parsePortfolioAmount("0,001 BTC","pt"),.001);
  assert.equal(parsePortfolioAmount("-1.000","pt"),0);
});
test("does not combine native values before conversion",()=>{
  const items=[{value:1000,currency:"BRL"},{value:1000,currency:"USD"},{value:.005,currency:"BTC"}];
  const missing=normalizePortfolio(items,"BRL",{USD:"5"});
  assert.deepEqual(missing.missing,["BTC"]);
  assert.equal(missing.total,0);
  assert.equal(missing.converted.length,0);
  const converted=normalizePortfolio(items,"BRL",{USD:"5",BTC:"500000"});
  assert.equal(converted.total,8500);
  assert.equal(converted.converted[1].value,5000);
  assert.equal(items[1].value,1000);
  assert.equal(parsePortfolioRate("0"),undefined);
  assert.equal(parsePortfolioRate("Infinity"),undefined);
  assert.equal(parsePortfolioRate("0,000025"),.000025);
});
