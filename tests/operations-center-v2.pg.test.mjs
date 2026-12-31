import {Client} from "pg";
import {readFileSync} from "node:fs";
import {resolve,dirname} from "node:path";
import {randomUUID} from "node:crypto";
import assert from "node:assert/strict";
import test from "node:test";

// This uses a fresh, disposable PostgreSQL fixture only; it cannot target a hosted/live DB.
const url=new URL(process.env.VI_OPS_TEST_DATABASE_URL??"postgresql://agent@127.0.0.1:55491/ops_fixture");
assert.ok(["127.0.0.1","localhost"].includes(url.hostname)&&url.pathname==="/ops_fixture","Only disposable loopback ops_fixture DB is permitted");
const sql=path=>readFileSync(path,"utf8").split("\n").map(line=>line.startsWith("\\ir ")?sql(resolve(dirname(path),line.slice(4))):line.startsWith("\\")?"":line).join("\n");
const migration=sql(resolve("supabase/review/20261231_operational_center_v2.sql"));
const ids=Array.from({length:6},(_,i)=>"00000000-0000-0000-0000-00000000000"+(i+1));
const make=async()=>{const c=new Client({connectionString:url.href});await c.connect();return c;};
const assume=async(c,id,role="authenticated")=>{await c.query("reset role");await c.query("set role "+role);await c.query("select set_config('request.jwt.claim.sub',$1,false)",[id??""]);};
const cmd=async(c,act,key,ver,payload={},operation=randomUUID())=>(await c.query("select public.vi_ops_command($1,$2,$3,$4,$5) result",[act,key,ver,payload,operation])).rows[0].result;
const snap=async(c,view="all")=>(await c.query("select public.vi_ops_snapshot_v2(p_view=>$1) data",[view])).rows[0].data;
const reject=(p,code,message)=>assert.rejects(p,e=>e.code===code&&(!message||e.message.includes(message)));
const SHA="a".repeat(64), zone="Asia/Kolkata";
const isPublicScope=(network,account_key)=>({network,account_key,locale:"pt",operation:"receipt"});
const fixtureKey=async(root,network,account,edition,status="ready")=>{
 const r=await root.query(`insert into public.vi_distribution_observations(source,source_ref,observed_at,edition_at,identity_key,network,account_key,locale,status,receipt_id,permalink,part_count,record)
 values('native',$4,clock_timestamp()-interval '1 minute',clock_timestamp()-interval '1 hour',jsonb_build_array($1::text,$2::text,'pt',$3::text,1)::text,$1,$2,'pt',$5,null,null,case when $1='threads' then 5 else 1 end,
 public.fixture_receipt($1,$2,'pt',$3,$4)||jsonb_build_object('status',$5::text,'reason',case when $5='held' then 'quota' else 'none' end)) returning identity_key`,[network,account,edition,"v2-fixture:"+edition,status]);
 return r.rows[0].identity_key;
};
const getDay=async(root,tz=zone)=>(await root.query("select ((now() at time zone $1)::date)::text as local_day_text",[tz])).rows[0].local_day_text;
const addPreviousClaim=async(root,key,network,account,actor,tz=zone)=>{
 const day=await getDay(root,tz);
 await root.query(`insert into vi_ops.quota(network,account_key,tz,local_day,capacity,min_interval_seconds)
 values($1,$2,$3,$4::date-1,10,0)`,[network,account,tz,day]);
 await root.query(`insert into vi_ops.claim(destination_key,network,account_key,local_day,actor,claimed_at)
 values($1,$2,$3,$4::date-1,$5,($4::date::timestamp at time zone $6)-interval '1 second')`,[key,network,account,day,actor,tz]);
};
const addRoute=async(admin,key,owner,environment,opts={})=>{
 const now=Date.now();
 await cmd(admin,"route",key,null,{owner_id:owner,tz:opts.tz??zone,environment,slot_start:new Date(now-60000).toISOString(),slot_end:new Date(now+3600000).toISOString(),next_action:"Fixture only",revision_sha:SHA});
 if(opts.approve!==false) await cmd(admin,"approve_route",key,1,{rationale:"Fixture QA verified"});
};
const nativeConfirm=async(root,key,receipt)=>{
 await root.query(`insert into public.vi_distribution_observations(source,source_ref,observed_at,edition_at,identity_key,network,account_key,locale,status,receipt_id,permalink,part_count,record)
 select 'native',source_ref||':confirmed',clock_timestamp(),edition_at,identity_key,network,account_key,locale,'confirmed',$2,null,part_count,
 record||jsonb_build_object('status','confirmed','evidence','native_ui','receipt_id',$2::text,'source_ref',source_ref||':confirmed')
 from public.vi_distribution_observations where identity_key=$1 order by observed_at desc limit 1`,[key,receipt]);
};

test("Central v2: revision guard, independent tabs, cooldown, rolling cross-midnight, scoped pages and passive evidence",async()=>{
 const root=await make(),admin=await make(),a=await make(),b=await make();
 try{
  await root.query(sql(resolve("tests/video-inventory.pg.sql")));
  await root.query(sql(resolve("supabase/review/20261230_operational_center.sql")));
  // Existing gate must be closed, and an unreviewed command body must fail closed before ALTER.
  await root.query("update vi_ops.gate set writes_enabled=true");
  await reject(root.query(migration),"55000","ops_v2_requires_closed_gate");await root.query("rollback");
  await root.query("update vi_ops.gate set writes_enabled=false");
  const legacyCommand=(await root.query("select pg_get_functiondef('public.vi_ops_command(text,text,bigint,jsonb,uuid)'::regprocedure) def")).rows[0].def;
  await root.query(legacyCommand.replace(/\$function\$[\s\S]*?\$function\$/,()=>"$function$begin return '{}'::jsonb; end$function$"));
  await reject(root.query(migration),"55000","ops_v2_revision_mismatch");await root.query("rollback");
  await root.query(legacyCommand);
  const legacyData=async()=>JSON.stringify((await root.query("select jsonb_agg(to_jsonb(t) order by id) data from public.vi_distribution_observations t")).rows);
  const before=await legacyData();
  // A prior-day civil quota row is not converted or destroyed by the migration.
  await root.query("insert into vi_ops.quota(network,account_key,tz,local_day,capacity,min_interval_seconds) values('facebook','fixture-legacy','UTC','2026-01-01',10,15)");
  await root.query(migration);assert.equal(await legacyData(),before);
  assert.equal((await root.query("select window_mode from vi_ops.quota where account_key='fixture-legacy'")).rows[0].window_mode,"calendar_day");
  await reject(root.query(migration),"55000","ops_v2_revision_mismatch");await root.query("rollback");
  assert.equal((await root.query("select writes_enabled from vi_ops.gate")).rows[0].writes_enabled,false);
  await assume(admin,ids[0]);await assume(a,ids[2]);await assume(b,ids[4]);
  await reject(cmd(admin,"grant",ids[2],null,{module:"distribution",enabled:true}),"42501");
  await root.query("update vi_ops.gate set writes_enabled=true; update public.vi_distribution_gate set import_enabled=true");
  const scopesA=[isPublicScope("whatsapp","wa-v2-a"),isPublicScope("facebook","fb-v2-a"),isPublicScope("threads","threads-v2"),isPublicScope("youtube","yt-v2")];
  const scopesB=[isPublicScope("whatsapp","wa-v2-b"),isPublicScope("x","x-v2")];
  await admin.query("select public.vi_editorial_configure($1,'Muse fixture',true,$2,$3)",[ids[2],JSON.stringify(scopesA),randomUUID()]);
  await admin.query("select public.vi_editorial_configure($1,'Harpia fixture',true,$2,$3)",[ids[4],JSON.stringify(scopesB),randomUUID()]);
  await cmd(admin,"grant",ids[2],null,{module:"distribution",enabled:true});await cmd(admin,"grant",ids[4],null,{module:"distribution",enabled:true});
  const waA=await fixtureKey(root,"whatsapp","wa-v2-a","wa-a"),waB=await fixtureKey(root,"whatsapp","wa-v2-b","wa-b"),xB=await fixtureKey(root,"x","x-v2","x-b"),fbA=await fixtureKey(root,"facebook","fb-v2-a","fb-a");
  for(const [key,owner] of [[waA,ids[2]],[waB,ids[4]],[xB,ids[4]],[fbA,ids[2]]]){
   await addRoute(admin,key,owner,"tela2");await cmd(admin,"quota",key,null,{tz:zone,local_day:await getDay(root),capacity:10,min_interval_seconds:0});
  }
  const nativeBefore=await legacyData();
  // Two actors, separate local resources: allow only one unresolved per canonical tab (including WhatsApp).
  const both=await Promise.allSettled([cmd(a,"reserve",waA,2),cmd(b,"reserve",xB,2)]);
  assert.equal(both.filter(r=>r.status==="fulfilled").length,2,"different fixed Tela 2 resources must not block one another");
  await reject(cmd(a,"reserve",fbA,2),"22023","session_reserved"); // same actor, different tab
  await reject(cmd(b,"reserve",waB,2),"22023","session_reserved"); // both same actor and shared tab
  assert.equal(await legacyData(),nativeBefore,"coordination must not change publication history");
  const sd=await snap(admin,"distribution");
  assert.equal(sd.destinations.find(d=>d.destination_key===waA).resource_key,"tela2:whatsapp");
  assert.equal(sd.destinations.find(d=>d.destination_key===xB).resource_key,"tela2:x");
  assert.equal(sd.destinations.find(d=>d.destination_key===fbA).resource_key,"tela2:meta");
  // Expiry alone keeps lease unresolved; a fabricated reconciliation is rejected.
  await root.query("update vi_ops.route set reserved_until=now()-interval '1 second' where destination_key=$1",[waA]);
  await reject(cmd(admin,"reconcile",waA,3,{evidence:"No native proof",next_action:"Try again"}),"22023","native_reconciliation_required");
  assert.ok((await snap(admin,"recovery")).destinations.some(d=>d.destination_key===waA));
  // Release X first, prove shared WhatsApp alone is exclusive across identities even if expired.
  await nativeConfirm(root,xB,"x-v2-proof");await cmd(admin,"reconcile",xB,3,{evidence:"Fixture native",next_action:"Archived"});
  await reject(cmd(b,"reserve",waB,2),"22023","session_reserved");
  await nativeConfirm(root,waA,"wa-a-proof");await cmd(admin,"reconcile",waA,3,{evidence:"Fixture native",next_action:"Archived"});
  await reject(cmd(b,"reserve",waB,2),"22023","resource_cooldown");
  // Fixture-only clock adjustment: a different tab never shares the WhatsApp release cooldown.
  await cmd(a,"reserve",fbA,2);await nativeConfirm(root,fbA,"fb-a-proof");await cmd(admin,"reconcile",fbA,3,{evidence:"Fixture native",next_action:"Archived"});
  await root.query("update vi_ops.route set released_at=now()-interval '6 minutes' where destination_key=$1",[waA]);
  await cmd(b,"reserve",waB,2);
  // Rolling quota is persistent and counts the prior civil day's recent claim. No unapproved scope.
  const prev=await fixtureKey(root,"threads","threads-v2","threads-prev"),next=await fixtureKey(root,"threads","threads-v2","threads-next");
  await addRoute(admin,prev,ids[2],"own_cloud");await addRoute(admin,next,ids[2],"own_cloud");
  await addPreviousClaim(root,prev,"threads","threads-v2",ids[2]);
  const day=await getDay(root);
  const quota={tz:zone,local_day:day,capacity:1,min_interval_seconds:0};
  await cmd(admin,"quota",next,null,{...quota,window_mode:"rolling_24h"});
  await root.query("delete from vi_ops.quota where network='threads' and account_key='threads-v2' and local_day=$1",[day]);
  const rolling=(await snap(admin)).quota.find(q=>q.account_key==="threads-v2"&&q.rolling_policy);
  assert.equal(rolling.window_mode,"rolling_24h");assert.equal(rolling.usage_basis,"rolling_24h");assert.equal(rolling.reserved,1);assert.equal(rolling.window_seconds,86400);
  await reject(cmd(a,"reserve",next,2),"22023","quota_unavailable");
  assert.equal((await root.query("select count(*)::int n from vi_ops.quota where network='threads' and account_key='threads-v2' and local_day=$1",[day])).rows[0].n,0,"failed reserve must roll back newly materialized ledger");
  await reject(cmd(admin,"quota",next,null,{...quota,window_mode:"calendar_day"}),"22023","rolling_window_active");
  // An older caller omitting window_mode preserves the policy; fresh day ledger appears only on successful claim.
  await cmd(admin,"quota",next,null,{...quota,capacity:2});
  await root.query("delete from vi_ops.quota where network='threads' and account_key='threads-v2' and local_day=$1",[day]);
  await cmd(a,"reserve",next,2);
  assert.equal((await root.query("select window_mode from vi_ops.quota where network='threads' and account_key='threads-v2' and local_day=$1",[day])).rows[0].window_mode,"rolling_24h");
  assert.equal((await snap(admin)).quota.find(q=>q.account_key==="threads-v2"&&q.rolling_policy).reserved,2);
  await nativeConfirm(root,next,"threads-next-proof");await cmd(admin,"reconcile",next,3,{evidence:"Fixture native",next_action:"Archived"});
  // Civil mode still honors per-day capacity, but cooldown cannot reset at midnight.
  const ytPrev=await fixtureKey(root,"youtube","yt-v2","yt-prev"),ytNext=await fixtureKey(root,"youtube","yt-v2","yt-next");
  await addRoute(admin,ytPrev,ids[2],"own_cloud");await addRoute(admin,ytNext,ids[2],"own_cloud");
  await addPreviousClaim(root,ytPrev,"youtube","yt-v2",ids[2]);
  await cmd(admin,"quota",ytNext,null,{tz:zone,local_day:day,capacity:3,min_interval_seconds:86400});
  await reject(cmd(a,"reserve",ytNext,2),"22023","quota_unavailable");
  // Competing actors must serialize even for distinct destination keys in shared WhatsApp.
  await nativeConfirm(root,waB,"wa-b-proof");await cmd(admin,"reconcile",waB,3,{evidence:"Fixture native",next_action:"Archived"});
  await root.query("update vi_ops.route set released_at=now()-interval '6 minutes' where destination_key=$1",[waB]);
  const raceA=await fixtureKey(root,"whatsapp","wa-v2-a","wa-race-a"),raceB=await fixtureKey(root,"whatsapp","wa-v2-b","wa-race-b");
  await addRoute(admin,raceA,ids[2],"tela2");await addRoute(admin,raceB,ids[4],"tela2");
  const race=await Promise.allSettled([cmd(a,"reserve",raceA,2),cmd(b,"reserve",raceB,2)]);
  assert.equal(race.filter(r=>r.status==="fulfilled").length,1);
  assert.ok(race.find(r=>r.status==="rejected")?.reason?.message.includes("session_reserved"));
  // View filters are applied before pagination (fifty unrelated work rows cannot hide production).
  await root.query(`insert into vi_ops.work(work_key,module,title,objective,owner_id,priority,phase,criterion,next_action,origin_ref)
   select 'fixture-other-'||n,'governance','Fixture other '||n,'Test objective',$1,0,'QA','Fixture proof','Check','fixture:'||n from generate_series(1,60)n`,[ids[0]]);
  await root.query(`insert into vi_ops.work(work_key,module,title,objective,owner_id,priority,phase,criterion,next_action,origin_ref,private)
   values('fixture-last-production','production','Fixture production','Test',$1,3,'QA','Proof','Check','fixture:production',true)`,[ids[0]]);
  const prod=await snap(admin,"production");assert.equal(prod.pagination.work_total,1);assert.equal(prod.work[0].work_key,"fixture-last-production");assert.equal(prod.destinations.length,0);
  assert.equal(prod.counts.total,61);assert.ok(prod.last_recorded_at);assert.ok(prod.work_updated_at);
  const legacy=(await admin.query("select public.vi_ops_snapshot() data")).rows[0].data;assert.equal(legacy.view,"all");assert.equal(legacy.work.length,50);
  assert.equal((await snap(a,"production")).work.length,0);assert.ok(!(await snap(a)).quota.length);
  await reject(a.query("select * from vi_ops.quota_policy"),"42501");
  await reject(a.query("select vi_ops.quota_snapshot()"),"42501");
  await reject(snap(admin,"bogus"),"22023","invalid_filter");
  await assume(b,null,"anon");await reject(snap(b),"42501");
  await root.query("update vi_ops.gate set writes_enabled=false");await reject(cmd(admin,"reserve",ytNext,2),"42501","ops_write_disabled");
  // Explicit native fixture confirmations above are the only distribution evidence inserts; no automatic publisher.
  assert.equal((await root.query("select count(*)::int n from public.vi_distribution_observations where source_ref like 'v2-fixture:%:confirmed'")).rows[0].n,5);
 }finally{await Promise.all([root.end(),admin.end(),a.end(),b.end()]);}
});
