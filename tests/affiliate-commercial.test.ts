import test from "node:test";
import assert from "node:assert/strict";
import {ELITE_PLANS,illustrativeCommission,cohortYear} from "../src/partners/onboarding/eliteCommercial";
test("USD and BRL reference plans match official offer and 40% examples",()=>{
 assert.deepEqual(ELITE_PLANS.map(x=>illustrativeCommission(x.usdCents,1)),[1200,3200,5800,9600]);
 assert.deepEqual(ELITE_PLANS.map(x=>illustrativeCommission(x.brlCents,1)),[6560,17480,32200,53400]);
});
test("12-month cohorts never count future renewals and annual has none",()=>{
 assert.deepEqual(ELITE_PLANS.map(x=>cohortYear(x.months).total),[304,240,168,120]);
 assert.deepEqual(ELITE_PLANS.map(x=>illustrativeCommission(x.usdCents,cohortYear(x.months).total)),[364800,768000,974400,1152000]);
});
test("negative, fractional and impossible renewals are refused",()=>{
 assert.throws(()=>illustrativeCommission(3000,-1));
 assert.throws(()=>illustrativeCommission(3000,1.2));
 assert.throws(()=>cohortYear(1,10,[11]));
 assert.throws(()=>cohortYear(1,10,[8,9]));
});
