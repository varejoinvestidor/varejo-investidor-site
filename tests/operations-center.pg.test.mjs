import {Client} from "pg";
import {readFileSync} from "node:fs";
import {resolve,dirname} from "node:path";
import {randomUUID} from "node:crypto";
import assert from "node:assert/strict";
import test from "node:test";
const url=new URL(process.env.VI_OPS_TEST_DATABASE_URL??"postgresql://agent@127.0.0.1:55491/ops_fixture");
assert.ok(["127.0.0.1","localhost"].includes(url.hostname)&&url.pathname==="/ops_fixture","Only disposable loopback ops_fixture DB is permitted");
const sql=(path)=>readFileSync(path,"utf8").split("\n").map(line=>line.startsWith("\\ir ")?sql(resolve(dirname(path),line.slice(4))):line.startsWith("\\")?"":line).join("\n");
const ids=Array.from({length:6},(_,i)=>"00000000-0000-0000-0000-00000000000"+(i+1));
const make=async()=>{const c=new Client({connectionString:url.href});await c.connect();return c;};
const assume=async(c,id,role="authenticated")=>{await c.query("reset role");await c.query("set role "+role);await c.query("select set_config('request.jwt.claim.sub',$1,false)",[id??""]);};
const cmd=async(c,act,key,ver,payload={},operation=randomUUID())=>(await c.query("select public.vi_ops_command($1,$2,$3,$4,$5) result",[act,key,ver,payload,operation])).rows[0].result;
const snap=async(c)=>(await c.query("select public.vi_ops_snapshot() data")).rows[0].data;
const reject=(p,code)=>assert.rejects(p,e=>e.code===code);
const work=(key,owner=ids[2],module="distribution")=>({work_key:key,module,title:"Fixture "+key,objective:"Fixture objective",owner_id:owner,locale:"pt",priority:2,phase:"QA",criterion:"Native evidence",next_action:"Check source",origin_ref:"fixture:"+key});
test("Postgres native: migration, gate, scopes, exact replay, concurrency, quota, transfer, confirmation and rollback",async()=>{
 const root=await make(),a=await make(),b=await make(),other=await make();
 try{
 await root.query(sql(resolve("tests/video-inventory.pg.sql")));
 // Synthetic WhatsApp accounts; only exact public scope can cross the boundary.
 await root.query(`insert into public.vi_distribution_observations(source,source_ref,observed_at,edition_at,identity_key,network,account_key,locale,status,receipt_id,permalink,part_count,record)
 select 'native','wa-fixture-'||a,'2026-01-03T12:00Z','2026-01-03T11:00Z',jsonb_build_array('whatsapp',a,'pt','wa-fixture',1)::text,'whatsapp',a,'pt','ready',null,null,1,
 public.fixture_receipt('whatsapp',a,'pt','wa-fixture','wa-fixture-'||a)||jsonb_build_object('format','message','edition_at','2026-01-03T11:00:00.000Z','observed_at','2026-01-03T12:00:00.000Z')
 from unnest(array['wa-public-a','wa-public-b']) v(a)`);
 const scopeBefore=JSON.stringify((await root.query("select * from public.vi_editorial_scopes order by user_id,network,account_key,locale,operation")).rows);
 // Existing inventory and receipt rows are retained byte-for-byte during migration.
 const legacy=async()=>JSON.stringify((await root.query("select (select jsonb_agg(to_jsonb(t) order by id) from public.vi_distribution_observations t) observations,(select jsonb_agg(to_jsonb(t) order by edition_key,network) from public.vi_video_destinations t) video")).rows);
 const before=await legacy();
 const accessFn=(await root.query("select pg_get_functiondef('public.vi_editorial_allowed(text,text,text,text)'::regprocedure) def")).rows[0].def;
 // An unreviewed dependency revision must abort the whole migration.
 const divergent=accessFn.replace(/\$function\$[\s\S]*?\$function\$/, () => "$function$select false$function$");
 assert.notEqual(divergent,accessFn);
 await root.query(divergent);
 await reject(root.query(sql(resolve("supabase/review/20261230_operational_center.sql"))),"55000");
 await root.query("rollback");
 assert.equal((await root.query("select to_regnamespace('vi_ops') is null absent")).rows[0].absent,true);
 await root.query(accessFn);
 await root.query(sql(resolve("supabase/review/20261230_operational_center.sql")));
 assert.equal(await legacy(),before);
 assert.equal(JSON.stringify((await root.query("select * from public.vi_editorial_scopes order by user_id,network,account_key,locale,operation")).rows),scopeBefore);
 await assume(a,ids[0]);await reject(cmd(a,"grant",ids[2],null,{module:"distribution",enabled:true}),"42501");
 await root.query("update vi_ops.gate set writes_enabled=true; update public.vi_distribution_gate set import_enabled=true");
 await a.query("select public.vi_editorial_configure($1,'Harpia fixture',true,$2,$3)",[ids[4],JSON.stringify([{network:"facebook",account_key:"fb-pt",locale:"pt",operation:"receipt"}]),randomUUID()]);
 await cmd(a,"grant",ids[2],null,{module:"distribution",enabled:true});
 await cmd(a,"grant",ids[4],null,{module:"distribution",enabled:true});
 await cmd(a,"grant",ids[3],null,{module:"articles",enabled:true});
 await cmd(a,"create_work","fixture-work",null,work("fixture-work"));
 await cmd(a,"create_work","private-work",null,{...work("private-work",ids[0],"reports"),private:true});
 await cmd(a,"daily_summary","2026-01-01",null,{reference:"fixture-summary"});
 await reject(cmd(a,"daily_summary","2026-01-01",null,{reference:"duplicate summary"}),"23505");
 await cmd(a,"dependency","private-work",1,{requires_key:"fixture-work"});
 await reject(cmd(a,"dependency","fixture-work",1,{requires_key:"private-work"}),"22023");
 const snapA=await snap(a);assert.equal(snapA.counts.total,2);
 assert.equal(snapA.distribution.confirmed,1);assert.ok(snapA.distribution.unverified>=1);
 const batch=[work("import01"),work("import02")];const op=randomUUID();
 const preview=(await a.query("select public.vi_ops_import_work($1,true,null,$2) result",[JSON.stringify(batch),op])).rows[0].result;
 assert.equal(preview.inserted,2);assert.equal((await snap(a)).counts.total,2);
 await reject(a.query("select public.vi_ops_import_work($1,false,$2,$3)",[JSON.stringify(batch),"bad",op]),"22023");
 const imported=(await a.query("select public.vi_ops_import_work($1,false,$2,$3) result",[JSON.stringify(batch),preview.digest,op])).rows[0].result;
 assert.equal(imported.inserted,2);
 const replay=(await a.query("select public.vi_ops_import_work($1,false,$2,$3) result",[JSON.stringify(batch),preview.digest,op])).rows[0].result;
 assert.equal(replay.repeated,2);assert.equal((await snap(a)).counts.total,4);
 await reject(cmd(a,"update_work","import01",1,{owner_id:ids[3]}),"42501");
 await reject(cmd(a,"update_work","import01",1,{due_at:"2026-12-30T23:00:00"}),"22023");
 await cmd(a,"update_work","import01",1,{owner_id:ids[2],priority:1,due_at:"2026-12-30T23:00:00-03:00"});
 assert.equal((await snap(a)).work.find(w=>w.work_key==="import01").priority,1);
 await assume(b,ids[2]);await reject(cmd(b,"update_work","import01",2,{priority:0}),"42501");
 await reject(cmd(b,"update_work","import01",2,{owner_id:ids[4]}),"42501");
 let sb=await snap(b);assert.equal(sb.counts.total,3);assert.ok(!JSON.stringify(sb).includes("private-work"));
 await reject(b.query("select * from vi_ops.work"),"42501");
 await reject(cmd(b,"update_work","private-work",2,{status:"active"}),"42501");
 await reject(b.query("delete from vi_ops.event"),"42501");
 await reject(cmd(b,"update_work","fixture-work",1,{status:"done",evidence:"fake"}),"42501");
 const change=randomUUID();assert.equal((await cmd(b,"update_work","fixture-work",1,{status:"active"},change)).ok,true);
 assert.equal((await cmd(b,"update_work","fixture-work",1,{status:"active"},change)).repeated,true);
 await reject(cmd(b,"update_work","fixture-work",1,{status:"paused",reason:"x"},change),"23505");
 await reject(cmd(b,"update_work","fixture-work",1,{status:"review"}),"40001");
 await assume(other,ids[3]);assert.equal((await snap(other)).counts.total,0);assert.equal((await snap(other)).destinations.length,0);
 assert.equal((await other.query("select count(*)::int n from public.private_commercial_fixture")).rows[0].n,0);
 await reject(cmd(other,"grant",ids[3],null,{module:"reports",enabled:true}),"42501");
 await assume(other,null,"anon");await reject(snap(other),"42501");
 const k='["facebook", "fb-pt", "pt", "edition-b", 1]';
 const now=Date.now(),tz="Asia/Kolkata";const day=new Intl.DateTimeFormat("en-CA",{timeZone:tz,year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(now));
 await cmd(a,"route",k,null,{owner_id:ids[2],tz,slot_start:new Date(now-60000).toISOString(),slot_end:new Date(now+3600000).toISOString(),next_action:"Fixture only",revision_sha:"a".repeat(64)});
 await cmd(a,"quota",k,null,{tz,local_day:day,capacity:1,min_interval_seconds:10});
 await cmd(a,"routine",k,null,{routine_key:"fixture-routine",owner_id:ids[2],title:"Fixture IANA",tz,local_time:"11:30",weekdays:[1,2,3],duration_minutes:15,prep_hours:24,environment:"tela2",source_ref:"fixture"});
 assert.equal((await snap(a)).routines[0].enabled,false);
 // Cannot claim before approval of exact hash.
 await reject(cmd(b,"reserve",k,1),"22023");
 await cmd(a,"approve_route",k,1,{rationale:"Fixture QA evidence"});
 await cmd(a,"transfer",k,2,{to:ids[4],reason:"Fixture transfer"});
 await reject(cmd(b,"reserve",k,3),"22023");
 await assume(other,ids[4]);await cmd(other,"accept_transfer",k,3);
 await reject(cmd(b,"reserve",k,4),"42501");
 await assume(b,ids[4]);
 const results=await Promise.allSettled([cmd(other,"reserve",k,4),cmd(b,"reserve",k,4),cmd(a,"reserve",k,4)]);
 assert.equal(results.filter(x=>x.status==="fulfilled").length,1);
 assert.equal(results.filter(x=>x.status==="rejected").length,2);
 assert.equal((await root.query("select count(*)::int n from vi_ops.claim")).rows[0].n,1);
 await reject(cmd(a,"transfer",k,5,{to:ids[2],reason:"not after reservation"}),"22023");
 await root.query("update vi_ops.route set reserved_until=now()-interval '1 minute' where destination_key=$1",[k]);
 await reject(cmd(other,"reserve",k,5),"22023");
 await reject(cmd(a,"reconcile",k,5,{evidence:"no native proof",next_action:"retry"}),"22023");
 const after=await legacy();assert.equal(after,before,"Coordination did not modify legacy records");
 // Only an explicit account scope enables a public WhatsApp destination.
 const wa='["whatsapp", "wa-public-a", "pt", "wa-fixture", 1]';
 const waOther='["whatsapp", "wa-public-b", "pt", "wa-fixture", 1]';
 const waPrivate='["whatsapp", "whatsapp-harpia-pt", "pt", "'+'a'.repeat(64)+'", 1]';
 const publicWa={network:"whatsapp",account_key:"wa-public-a",locale:"pt",operation:"receipt"};
 await reject(a.query("select public.vi_editorial_configure($1,'Private forbidden',true,$2,$3)",[ids[4],JSON.stringify([{...publicWa,account_key:"whatsapp-harpia-pt"}]),randomUUID()]),"23514");
 await a.query("select public.vi_editorial_configure($1,'Scoped fixture',true,$2,$3)",[ids[4],JSON.stringify([{network:"facebook",account_key:"fb-pt",locale:"pt",operation:"receipt"},publicWa]),randomUUID()]);
 await cmd(a,"route",wa,null,{owner_id:ids[4],tz:"America/Sao_Paulo",slot_start:new Date(now-60000).toISOString(),slot_end:new Date(now+3600000).toISOString(),next_action:"Fixture only"});
 await reject(cmd(a,"route",waOther,null,{owner_id:ids[4],tz:"America/Sao_Paulo",slot_start:new Date(now-60000).toISOString(),slot_end:new Date(now+3600000).toISOString(),next_action:"Fixture only"}),"42501");
 await reject(cmd(a,"route",waPrivate,null,{owner_id:ids[4],tz:"America/Sao_Paulo",slot_start:new Date(now-60000).toISOString(),slot_end:new Date(now+3600000).toISOString(),next_action:"Fixture only"}),"22023");
 let waData=await snap(other);assert.ok(waData.destinations.some(d=>d.destination_key===wa));assert.ok(!waData.destinations.some(d=>[waOther,waPrivate].includes(d.destination_key)));
 assert.equal((await other.query("select count(*)::int n from jsonb_array_elements(public.vi_editorial_workspace()->'parts') p where p->>'network'='whatsapp'")).rows[0].n,1);
 // Rollback switches off writes; data preserved. Reversal of additive objects only in fixture.
 const workCount=(await snap(a)).counts.total;
 await root.query(sql(resolve("supabase/review/20261230_operational_center_rollback.sql")));
 assert.equal((await snap(a)).counts.total,workCount);
 assert.ok(!(await snap(other)).destinations.some(d=>d.destination_key===wa));
 assert.equal((await other.query("select count(*)::int n from jsonb_array_elements(public.vi_editorial_workspace()->'parts') p where p->>'network'='whatsapp'")).rows[0].n,0);
 await reject(cmd(a,"create_work","late",null,work("late")),"42501");
 await root.query("drop function public.vi_ops_import_work(jsonb,boolean,text,uuid);drop function public.vi_ops_command(text,text,bigint,jsonb,uuid);drop function public.vi_ops_snapshot(text,text,text,text,int,timestamptz,timestamptz,uuid,text,text,text);drop schema vi_ops cascade");
 assert.equal(await legacy(),before);
 } finally{await Promise.all([root.end(),a.end(),b.end(),other.end()]);}
});
