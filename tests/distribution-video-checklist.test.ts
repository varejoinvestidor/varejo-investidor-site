import test from "node:test";
import assert from "node:assert/strict";
import {canCompleteVideoQA,videoHoldControl,hasActiveVideoHold,parseVideoHoldRequest,groupVideoEditions,loadCompleteVideoChecklist,NETWORK_LABELS,statusView,requiresAttention,topicTitle,type VideoChecklistItem} from "../src/publisher/editorial/videoChecklistModel";
const locales=["pt","en","es","fr","hi","ar","fa","tr","ja","de","it","ru","id","pl","tl","ko","vi","th","bn","zh","ur","he"];
const rows:VideoChecklistItem[]=["bitcoin","ouro","uniswap"].flatMap(topic=>locales.flatMap(locale=>NETWORK_LABELS.map(([network])=>({
 edition_key:topic+"-"+locale,topic_key:topic,locale,recorded_on:"2026-12-27",version:"test-only",production_state:"ready",media_sha256:"a".repeat(64),network,account_key:network+"-"+locale,slot_at:null,evidence_state:network==="facebook"?"reported":network==="youtube"?"confirmed":"nd",version_match:network==="youtube"?"exact":"nd",receipt_id:network==="youtube"?"receipt-"+topic+"-"+locale:null,permalink:null,observed_at:null,updated_at:"2026-12-28T00:00:00Z"
}))));
const summary={total:66,ready:66,review:0,held:0};
test("66 complete edition rows, nine destination columns, 594 distinct records across pages",async()=>{
 const result=await loadCompleteVideoChecklist(async p=>({items:rows.slice((p-1)*100,p*100),summary}));
 assert.equal(result.partial,false);assert.equal(result.items?.length,594);
 const grouped=groupVideoEditions(result.items??[]);assert.equal(grouped.length,66);
 assert.ok(grouped.every(g=>Object.keys(g.destinations).length===9));
 assert.equal(statusView("reported").label,"Informado");assert.equal(statusView("confirmed").label,"Publicado");assert.equal(statusView("garbage").label,"N/D");
 assert.equal(requiresAttention(grouped[0].destinations.facebook),true);assert.equal(requiresAttention(grouped[0].destinations.youtube),false);
 assert.equal(topicTitle("bitcoin-resultado"),"Bitcoin Resultado");
});
test("unavailable, partial, duplicate or changed summary do not fabricate confirmations",async()=>{
 assert.deepEqual(await loadCompleteVideoChecklist(async()=>null),{items:null,summary:undefined,partial:false});
 const partial=await loadCompleteVideoChecklist(async p=>p===1?{items:rows.slice(0,100),summary}:null);assert.ok(partial.partial);assert.equal(partial.items?.length,100);
 const duplicate=await loadCompleteVideoChecklist(async p=>({items:p>1?rows.slice(0,100):rows.slice(0,100),summary}));assert.ok(duplicate.partial);assert.equal(duplicate.items?.length,100);
 const changed=await loadCompleteVideoChecklist(async p=>({items:rows.slice((p-1)*100,p*100),summary:p===1?summary:{...summary,total:67}}));assert.ok(changed.partial);
});
test("scope-aware rows do not manufacture destinations",async()=>{
 const scoped=rows.filter(x=>x.network==="facebook"&&x.locale==="pt");
 const data=await loadCompleteVideoChecklist(async()=>({items:scoped,summary:{total:3,ready:3,review:0,held:0}}));
 assert.ok(!data.partial);assert.equal(groupVideoEditions(data.items??[]).length,3);
 assert.ok(groupVideoEditions(data.items??[]).every(x=>Object.keys(x.destinations).length===1));
});

test("QA only review/held without evidence; partial, ready, known receipt or uncertain block",()=>{
 const base={...rows[0],hold:null,production_state:"review",evidence_state:"nd",receipt_id:null,permalink:null,version_match:"nd"};
 assert.equal(canCompleteVideoQA(base,[base]),true);
 assert.equal(canCompleteVideoQA({...base,production_state:"held"},[base]),true);
 assert.equal(canCompleteVideoQA({...base,production_state:"ready"},[base]),false);
 assert.equal(canCompleteVideoQA(base,[base],true),false);
 for(const evidence_state of ["reported","draft","scheduled","uncertain","failed","confirmed","receipt_recorded"]){
  assert.equal(canCompleteVideoQA(base,[{...base,evidence_state}]),false);
 }
 assert.equal(canCompleteVideoQA(base,[{...base,receipt_id:"fixture"}]),false);
 assert.equal(canCompleteVideoQA(base,[{...base,slot_at:"2026-01-01T00:00:00Z"}]),false);
});

test("hold controls are direction-only, fail closed on old/partial metadata, and separate release from QA",()=>{
 const ready={...rows[0],hold:null};
 const held={...ready,production_state:"held",hold:{hold_id:"9223372036854775807",reason:"license_unverified" as const,reference:"fixture-review",version:ready.version,sha:ready.media_sha256!,recorded_at:"2026-01-01T00:00:00Z"}};
 assert.equal(videoHoldControl(ready,true,false),"suspend");
 assert.equal(videoHoldControl(ready,false,true),null);
 assert.equal(videoHoldControl(ready,true,true,true),null);
 assert.equal(videoHoldControl({...ready,hold:undefined},true,true),null);
 assert.equal(videoHoldControl(held,true,false),"blocked");
 assert.equal(videoHoldControl(held,true,true),"release");
 assert.equal(videoHoldControl(held,false,true),null);
 assert.equal(videoHoldControl({...held,hold:{...held.hold,sha:"b".repeat(64)}},true,true),null);
 assert.equal(hasActiveVideoHold(held),true);
 const clean={...held,evidence_state:"nd",version_match:"nd",receipt_id:null,permalink:null};
 assert.equal(canCompleteVideoQA(clean,[clean]),false);
 assert.equal(canCompleteVideoQA({...clean,hold:undefined},[clean]),false);
 assert.equal(canCompleteVideoQA({...clean,hold:null},[clean]),true);
});
test("hold and release form parsing preserves exact version and bigint token without numeric coercion",()=>{
 const form=new FormData();
 const put=(o:Record<string,string>)=>Object.entries(o).forEach(([k,v])=>form.set(k,v));
 put({edition:"fixture-edition",version:"sha-123",sha:"a".repeat(64),holdAction:"video_hold",holdId:"",reason:"qa_conflict",reference:"fixture-review-1",operation:"70000000-0000-0000-0000-000000000001",holdAttestation:"yes"});
 assert.equal(parseVideoHoldRequest(form)?.p_hold_id,null);
 put({holdAttestation:"no"});assert.equal(parseVideoHoldRequest(form),null);
 put({holdAttestation:"yes",holdId:"1"});assert.equal(parseVideoHoldRequest(form),null);
 put({holdAction:"video_release_hold",holdId:"9223372036854775807",reason:"license_verified"});assert.equal(parseVideoHoldRequest(form)?.p_hold_id,"9223372036854775807");
 put({holdId:"9223372036854775808"});assert.equal(parseVideoHoldRequest(form),null);
 put({holdId:"42",reason:"qa_conflict"});assert.equal(parseVideoHoldRequest(form),null);
 put({reason:"license_verified",reference:"invalid reference"});assert.equal(parseVideoHoldRequest(form),null);
});
test("mixed snapshots within an edition are flagged as partial",async()=>{
 const a={...rows[0],hold:null},b={...rows[1],hold:null,version:"different"};
 const result=await loadCompleteVideoChecklist(async()=>({items:[a,b],summary:{total:1,ready:1,review:0,held:0}}));
 assert.equal(result.partial,true);
});
