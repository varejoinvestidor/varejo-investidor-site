import assert from "node:assert/strict";
import test from "node:test";
import {calendarDay,dateInput,dateText,ratio,progress,currentState,needsRecovery,sourceLink,type Destination} from "../src/publisher/operations/model";
import {adminWorkspaces} from "../src/publisher/admin/workspace";
const fixture={status:"accepted",reserved_by:null,reserved_until:null,conflict:false,route_reason:null} as Destination;
test("risk states preserve accepted and incomplete receipts; expiry requires reconciliation",()=>{
 assert.equal(currentState(fixture),"accepted");
 assert.equal(currentState({...fixture,status:"receipt_recorded"}),"receipt_recorded");
 assert.equal(currentState({...fixture,status:"confirmed",conflict:true}),"uncertain");
 assert.equal(currentState({...fixture,status:"ready",reserved_by:"fixture",reserved_until:"2026-01-01T00:00:00Z"},Date.parse("2026-01-02")),"uncertain");
 assert.ok(needsRecovery({...fixture,status:"held"}));
 assert.equal(ratio(0,0),"N/D");assert.equal(ratio(1,2),"50.0%");
 assert.equal(progress({progress_done:null,progress_total:null}),"N/D");
 assert.equal(progress({progress_done:105,progress_total:110}),"105/110 (95%)");
});
test("time zones use IANA including half hours; explicit offset required",()=>{
 assert.equal(dateInput("2026-12-30T17:00"),null);
 assert.equal(dateInput("2026-12-30T17:00:00-03:00"),"2026-12-30T20:00:00.000Z");
 assert.match(dateText("2026-12-30T10:00:00Z","Asia/Kolkata"),/15:30/);
 assert.match(dateText("2026-12-30T10:00:00Z","America/Sao_Paulo"),/07:00/);
 assert.equal(dateText(null),"N/D");
 assert.equal(calendarDay("2026-12-30T23:30:00Z","Asia/Kolkata"),"2026-12-31");
 assert.equal(calendarDay("2026-12-30T23:30:00Z","America/Sao_Paulo"),"2026-12-30");
 assert.equal(calendarDay("2026-12-30T23:30:00Z","Invalid/Zone"),null);
 assert.equal(sourceLink("javascript:alert(1)"),null);
 assert.equal(sourceLink("https://evil.test"),null);
});
test("operational entry is direction-only; editor agents use dedicated portal",()=>{
 assert.ok(adminWorkspaces("admin","equipe").flatMap(w=>w.items).some(x=>x.href==="/admin/operacoes"));
 assert.ok(!adminWorkspaces("editor","equipe").flatMap(w=>w.items).some(x=>x.href==="/admin/operacoes"));
 assert.ok(!adminWorkspaces("admin","socio").flatMap(w=>w.items).some(x=>x.href==="/admin/operacoes"));
});
import {parseClaim,futureClaimArguments} from "../src/publisher/operations/automationContract";
import {POST} from "../app/api/operations/n8n/route";
test("future n8n contract shares canonical CAS and is hard-disabled",async()=>{
 const x={schema:"VI-ops-claim-v1",destination_key:'["facebook", "fb-pt", "pt", "fixture", 1]',operation_id:"10000000-0000-0000-0000-000000000001",expected_version:1};
 assert.equal(parseClaim({...x,token:"secret"}),null);
 const parsed=parseClaim(x);assert.ok(parsed);assert.equal(futureClaimArguments(parsed).p_operation,x.operation_id);
 const response=await POST();assert.equal(response.status,503);
});
