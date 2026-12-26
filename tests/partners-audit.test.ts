import test from "node:test";
import assert from "node:assert/strict";
import journey from "../src/partners/onboarding/journey.json";
import {ratesValid} from "../src/partners/split";
import {ELITE_PLANS} from "../src/partners/onboarding/eliteCommercial";
import {ELITE_PRICE_REFERENCE} from "../src/data/eliteLastlinkPricingPt";
import {ADMIN_AREAS} from "../src/publisher/admin/access";
test("mandatory numbered journey has no optional dependency",()=>{
 const required=journey.onboarding_steps.filter(x=>x.required);assert.equal(required.length,11);
 const ids=required.map(x=>x.id);for(const s of required)assert.ok(s.depends_on.every(x=>ids.includes(x)),s.id);
});
test("require exact split in basis points",()=>{
 assert.equal(ratesValid(40,20,40),true);assert.equal(ratesValid(33.33,33.33,33.34),true);
 for(const parts of [[-1,50,51],[40,20,40.001],[NaN,20,80],[40,20,41],[100.01,0,-.01]])assert.equal(ratesValid(parts[0],parts[1],parts[2]),false);
});
test("reference prices derive from one official table",()=>{
 assert.deepEqual(ELITE_PLANS.map(p=>p.brlCents),ELITE_PRICE_REFERENCE.map(p=>p.totalBrlCents));
 assert.deepEqual(ELITE_PLANS.map(p=>p.usdCents),ELITE_PRICE_REFERENCE.map(p=>p.usd*100));
});
test("private commercial management navigation is direction only",()=>{
 for(const path of ["/admin/partnership/implantacao","/admin/partnership/parceiros","/admin/partnership/comissoes","/admin/partnership/lastlink"])assert.equal(ADMIN_AREAS.find(a=>a.href===path)?.directionOnly,true);
});
test("calculator may model a different contract rate without changing reference",async()=>{
 const {illustrativeCommission}=await import("../src/partners/onboarding/eliteCommercial");
 assert.equal(illustrativeCommission(3000,1,3000),900);
 assert.equal(illustrativeCommission(2400,3,4000),2880);
 assert.throws(()=>illustrativeCommission(3000,1,10001));
});
