import test from "node:test";
import assert from "node:assert/strict";
import { validateRecord,parseManifest,parseAudit,parseReport,groupEditions,summary,filterParts,instant,safePermalink,dateRange,type RecordV1,type CurrentPart,type Filters } from "../src/analytics/admin/distribution/model";
import { areaForPath,canOpenArea,accessDecision } from "../src/publisher/admin/access";
import { adminWorkspaces,missingAdminWorkspaceDestinations } from "../src/publisher/admin/workspace";
const row=(overrides:Partial<RecordV1>={}):RecordV1=>({
  network:"threads",account_key:"threads-pt",locale:"pt",level:"lobo",format:"text",edition_key:"fixture-thread",topic_key:"fixture-qa",
  part_index:1,part_count:5,part_type:"root",edition_at:"2026-12-28T10:30:00.000Z",local_tz:"America/Sao_Paulo",
  observed_at:"2026-12-28T10:35:00.000Z",verified_at:"2026-12-28T10:34:00.000Z",environment:"tela2",
  status:"confirmed",reason:"none",evidence:"native_ui",receipt_id:"example-receipt-1",permalink:null,source:"native",source_ref:"example-observation-1",
  visibility:"public",attempts:1,lock_state:"free",approval:"yes",prepare_seconds:0,reserve_seconds:5,send_seconds:10,receipt_seconds:15,...overrides});
const part=(r:RecordV1):CurrentPart=>({record:r,conflicts:[],observations:1});
const parts=()=>Array.from({length:5},(_,i)=>part(row({part_index:i+1,part_type:i?"reply":"root",receipt_id:"sample-"+i,source_ref:"sample-"+i})));
const f:Filters={network:"",account:"",locale:"",format:"",status:"",environment:"",level:"",reason:""};
test("requires explicit instants and real dates; BRT period bounds",()=>{
  assert.equal(instant("2026-12-28T07:30:00-03:00"),"2026-12-28T10:30:00.000Z");
  assert.equal(instant("2026-02-30T10:30:00Z"),null);assert.equal(instant("2026-12-28T07:30:00"),null);
  assert.equal(instant("2026-12-28T24:00:00Z"),null);
  assert.equal(dateRange("7",new Date("2026-12-28T01:00:00Z")).to,"2026-12-28T03:00:00.000Z");
});
test("destination confirmation requires timestamp and native evidence, not receipt from export",()=>{
  assert.ok(validateRecord(row()).record);
  assert.equal(validateRecord(row({receipt_id:null})).record,null);
  assert.equal(validateRecord(row({evidence:"api_accept"})).record,null);
  assert.equal(validateRecord(row({source:"n8n_export"})).record,null);
  assert.ok(validateRecord(row({status:"receipt_recorded",source:"n8n_export",evidence:"export_receipt"})).record);
  assert.ok(validateRecord(row({status:"accepted",evidence:"api_accept",verified_at:null})).record);
});
test("validates private metadata, no link, no personal text",()=>{
  const privateRow=row({network:"whatsapp",locale:"pt",level:"harpia",account_key:"whatsapp-harpia-pt",format:"message",edition_key:"a".repeat(64),
    source_ref:"b".repeat(64),receipt_id:"c".repeat(64),topic_key:"private-routine",part_type:"standalone",part_count:1,visibility:"private"});
  assert.ok(validateRecord(privateRow).record);
  assert.equal(validateRecord({...privateRow,content:"sensitive"}).record,null);
  assert.equal(validateRecord({...privateRow,receipt_id:"private-id"}).record,null);
  assert.equal(validateRecord({...privateRow,permalink:"https://whatsapp.com/channel/test/123"}).record,null);
  assert.equal(validateRecord({...privateRow,visibility:"public"}).record,null);
});
test("rejects mismatched formats, uncertain without cause, invented parts and unsafe links",()=>{
  assert.equal(validateRecord(row({format:"story"})).record,null);
  assert.equal(validateRecord(row({status:"uncertain",reason:"none"})).record,null);
  assert.equal(validateRecord(row({part_index:2,part_type:"root"})).record,null);
  assert.equal(validateRecord(row({part_count:2})).record,null);
  assert.equal(safePermalink("threads","https://threads.com/@example/post/abc"),true);
  assert.equal(safePermalink("threads","https://threads.com.evil.test/@example/post/abc"),false);
  assert.equal(safePermalink("whatsapp","https://whatsapp.com/channel/test"),false);
  assert.equal(safePermalink("site","https://www.varejoinvestidor.com/pt/../artigos/foo"),false);
  assert.equal(safePermalink("youtube","https://www.youtube.com/watch?v=12345678901"),true);
  assert.equal(safePermalink("youtube","https://www.youtube.com/watch?v=12345678901&secret=1"),false);
});
test("Threads 1+4 is five parts and one edition only upon exact proof",()=>{
  const all=parts();assert.equal(groupEditions(all)[0].complete,true);
  assert.equal(summary(all,all).complete,1);assert.equal(summary(all,all).confirmed,5);
  assert.equal(groupEditions(all.slice(0,4))[0].complete,false);
  const mixed=[...all.slice(0,4),part(row({part_index:5,part_type:"reply",status:"accepted",evidence:"api_accept"}))];
  assert.equal(groupEditions(mixed)[0].complete,false);
  assert.equal(summary(mixed,mixed).confirmed,4);
  const shown=filterParts(all,{...f,status:"confirmed"});assert.equal(summary(shown,all).complete,1);
  const changed=[...all.slice(0,4),part(row({part_index:5,part_type:"reply",edition_at:"2026-12-29T10:30:00.000Z"}))];
  assert.equal(groupEditions(changed)[0].complete,false);
});
test("conflicting receipt excluded, unknown part count remains unknown",()=>{
  const all=parts();all[0].conflicts=["duplicate_receipt"];
  assert.equal(summary(all,all).confirmed,4);assert.equal(summary(all,all).complete,0);
  assert.equal(summary(all,all).uncertain,1);
  assert.equal(groupEditions([part(row({part_count:null}))])[0].expected,null);
  assert.equal(groupEditions([part(row({part_count:null}))])[0].complete,false);
});
test("zero duration actually known, null duration N/D, p90 only five samples",()=>{
  const all=[part(row({prepare_seconds:null,receipt_seconds:0})),part(row({part_index:2,part_type:"reply",prepare_seconds:12,receipt_seconds:60}))];
  const s=summary(all,all);
  assert.deepEqual(s.stages.prepare_seconds,{n:1,median:12,p90:null});
  assert.deepEqual(s.stages.receipt_seconds,{n:2,median:30,p90:null});
});
test("manifest dedup and conflicting replay are atomic in local preview; no arbitrary fields",()=>{
  const a=row(),manifest=(records:unknown[])=>({schema:"VI-distribution-observations-v1",records});
  assert.equal(parseManifest(manifest([a,a])).repeated,1);
  assert.equal(parseManifest(manifest([a,a])).records.length,1);
  assert.equal(parseManifest(manifest([a,{...a,status:"held",reason:"duplicate"}])).records.length,0);
  assert.equal(parseManifest(manifest([a,{...a,phone:"example-private"}])).records.length,0);
});
test("existing PR159 export stays separate, validates count reconciliation, never stores raw text",()=>{
  const source={as_of:"2026-12-28T09:35:00+00:00",mode:"READ_ONLY",networks:{threads:{
    records:6,publication_records:5,state_counts:[{kind:"post",state:"verified",count:1},{kind:"reply",state:"verified",count:4},{kind:"lane",state:"available",count:1}],
    findings:[{row_id:"1",locale:"pt",kind:"reply",severity:"P0",code:"attempt_or_receipt_unresolved",body:"DO NOT COPY"}],
    automatic_dispatch_allowed:false,storage_deletion_allowed:false}}};
  const result=parseAudit(source);assert.equal(result?.networks[0].publicationRecords,5);
  assert.ok(!JSON.stringify(result).includes("DO NOT COPY"));
  assert.equal(parseAudit({...source,networks:{threads:{...source.networks.threads,records:7}}}),null);
});
test("navigation only direction/equipe; not linked in commercial preview or editor/contributor",()=>{
  const route="/admin/distribuicao";const area=areaForPath(route)!;
  assert.equal(canOpenArea(area,"equipe","admin"),true);assert.equal(canOpenArea(area,"equipe","editor"),false);
  assert.equal(accessDecision(route,"admin","socio").allowed,false);
  const visible=(role:"admin"|"editor"|"author",view:"equipe"|"socio"|null)=>adminWorkspaces(role,view).flatMap(x=>x.items).some(i=>i.href===route);
  assert.equal(visible("admin","equipe"),true);assert.equal(visible("admin","socio"),false);assert.equal(visible("editor","equipe"),false);assert.equal(visible("author",null),false);
  assert.ok(!missingAdminWorkspaceDestinations().includes(route));
});

test("full-period report accounting is independent of 12-edition detail pagination",()=>{
  const one=row({network:"instagram",account_key:"instagram-fixture",format:"story",part_type:"standalone",part_count:1});
  const data={total_parts:6001,edition_total:6001,complete:6001,page:501,page_count:501,accounts:["instagram-fixture"],
    states:{confirmed:6001},reasons:{},format_matrix:{"instagram:story":6001},
    by_network:{instagram:{total:6001,confirmed:6001,held:0,uncertain:0}},by_day:{"2026-12-28":{total:6001,confirmed:6001}},
    stages:Object.fromEntries(["prepare_seconds","reserve_seconds","send_seconds","receipt_seconds"].map(k=>[k,{n:6001,median:3,p90:6}])),
    parts:[{record:one,observation_count:1,conflict_codes:[]}]};
  const report=parseReport(data);assert.equal(report?.total,6001);assert.equal(report?.parts.length,1);
  assert.equal(parseReport({...data,states:{confirmed:6000}}),null);
  assert.equal(parseReport({...data,page_count:500}),null);
});
