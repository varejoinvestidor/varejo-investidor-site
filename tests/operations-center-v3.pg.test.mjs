import {Client} from "pg";
import {readFileSync} from "node:fs";
import {resolve,dirname} from "node:path";
import {randomUUID} from "node:crypto";
import assert from "node:assert/strict";
import test from "node:test";
const url=new URL(process.env.VI_OPS_TEST_DATABASE_URL??"postgresql://agent@127.0.0.1:55496/ops_fixture");
assert.ok(["127.0.0.1","localhost"].includes(url.hostname)&&url.pathname==="/ops_fixture","Disposable loopback fixture required");
const sql=path=>readFileSync(path,"utf8").split("\n").map(line=>line.startsWith("\\ir ")?sql(resolve(dirname(path),line.slice(4))):line.startsWith("\\")?"":line).join("\n");
const migration=sql(resolve("supabase/review/20270101_ops_snapshot_v3.sql"));
const rollback=sql(resolve("supabase/review/20270101_ops_snapshot_v3_rollback.sql"));
const make=async()=>{const c=new Client({connectionString:url.href});await c.connect();return c;};
const id=n=>"00000000-0000-0000-0000-00000000000"+n;
const assume=async(c,uid,role="authenticated")=>{await c.query("reset role");await c.query("set role "+role);await c.query("select set_config('request.jwt.claim.sub',$1,false)",[uid??""]);};
const snap=async(c,view="work",focus="all",page=1,key=null,dest=null,locale=null,search=null)=>(await c.query("select public.vi_ops_snapshot_v3(p_view=>$1,p_focus=>$2,p_page=>$3,p_work_key=>$4,p_dest_status=>$5,p_locale=>$6,p_search=>$7) data",[view,focus,page,key,dest,locale,search])).rows[0].data;
const reject=(p,code,msg)=>assert.rejects(p,e=>e.code===code&&(!msg||e.message.includes(msg)));
test("v3 snapshots are read-only, scoped before paging, focus and effective status remain consistent",async()=>{
 const root=await make(),admin=await make(),agent=await make();
 try {
  await root.query(sql(resolve("tests/video-inventory.pg.sql")));
  await root.query(sql(resolve("supabase/review/20261230_operational_center.sql")));
  await root.query(sql(resolve("supabase/review/20261231_operational_center_v2.sql")));
  await root.query("update vi_ops.gate set writes_enabled=true");
  await reject(root.query(migration),"55000","ops_v3_requires_closed_gate");await root.query("rollback");
  await root.query("update vi_ops.gate set writes_enabled=false");
  const prior=(await root.query("select pg_get_functiondef('public.vi_ops_snapshot_v2(text,text,text,text,int,timestamptz,timestamptz,uuid,text,text,text,text)'::regprocedure) def")).rows[0].def;
  await root.query(prior.replace(/\$function\$[\s\S]*?\$function\$/,()=>"$function$begin return '{}'::jsonb; end$function$"));
  await reject(root.query(migration),"55000","ops_v3_revision_mismatch");await root.query("rollback");
  await root.query(prior.replace(/\n/g,"\r\n"));
  assert.equal((await root.query("select md5(prosrc) hash from pg_proc where oid=to_regprocedure('public.vi_ops_snapshot_v2(text,text,text,text,int,timestamptz,timestamptz,uuid,text,text,text,text)')")).rows[0].hash,"2f31df10f6e255cb2290bd17c4f659b0");
  await root.query(migration);await root.query(rollback);
  await root.query(prior);await root.query(migration);
  await assume(admin,id(1));await assume(agent,id(3));
  await reject(snap(agent),"42501");
  // Dedicated agent with only production work; another owner's and private children are hidden.
  await root.query("update vi_ops.gate set writes_enabled=true");
  await admin.query("select public.vi_editorial_configure($1,'Fixture agent',true,$2,$3)",[id(3),JSON.stringify([{network:"facebook",account_key:"fb-fixture",locale:"pt",operation:"receipt"}]),randomUUID()]);
  await admin.query("select public.vi_ops_command('grant',$1,null,$2,$3)",[id(3),JSON.stringify({module:"production",enabled:true}),randomUUID()]);
  await root.query("update vi_ops.gate set writes_enabled=false");
  await root.query(`insert into vi_ops.work(work_key,module,title,objective,owner_id,priority,phase,criterion,next_action,origin_ref,status,evidence)
    select 'completed-'||n,'governance','Complete','Test',$1,0,'QA','Evidence','Archive','fixture:done','done','Fixture proof' from generate_series(1,65)n`,[id(1)]);
  await root.query(`insert into vi_ops.work(work_key,module,title,objective,owner_id,priority,phase,criterion,next_action,origin_ref,status,due_at,updated_at)
    values('parent','production','Parent','Test',$1,3,'QA','Proof','Check','fixture:parent','active',now()-interval '1 day',now()-interval '3 days'),
          ('today','production','Today','Test',$1,2,'QA','Proof','Check','fixture:today','active',((now() at time zone 'America/Sao_Paulo')::date+time '12:00') at time zone 'America/Sao_Paulo',now()),
          ('unassigned-time','production','No due','Test',$2,3,'QA','Proof','Check','fixture:future','planned',null,now())`,[id(3),id(1)]);
  await root.query(`insert into vi_ops.work(work_key,parent_key,module,title,objective,owner_id,priority,phase,criterion,next_action,origin_ref,private)
    values('public-child','parent','production','Visible child','Test',$1,3,'QA','Proof','Check','fixture:child',false),
          ('private-child','parent','production','Private child','Test',$2,3,'QA','Proof','Check','fixture:private',true)`,[id(3),id(1)]);
  const all=await snap(admin);
  assert.equal(all.counts.total,70);assert.equal(all.executive.open,5);assert.equal(all.executive.today,1);
  assert.equal(all.executive.stale,1);assert.equal(all.executive.no_evidence,5);assert.equal(all.executive.no_deadline,3);
  assert.equal(all.work.length,50);assert.ok(all.work.slice(0,5).every(w=>w.status!=="done"));
  assert.equal(all.work.find(w=>w.work_key==="parent").subtasks_total,2);
  const focus=await snap(admin,"work","stale");assert.equal(focus.pagination.work_total,1);assert.equal(focus.work[0].work_key,"parent");assert.equal(focus.executive.open,5);
  assert.equal((await snap(admin,"work","today")).work[0].work_key,"today");
  assert.equal((await snap(admin,"work","done",2)).work.length,15);
  assert.deepEqual((await snap(admin,"work","all",1,"parent")).work.map(w=>w.work_key),["parent"]);
  assert.equal((await snap(agent)).executive.open,3);assert.equal((await snap(agent,"work","all",1,"parent")).work[0].subtasks_total,1);
  assert.equal((await snap(agent,"work","all",1,"private-child")).work.length,0);
  assert.equal((await snap(agent)).counts.done,0);assert.equal((await snap(agent)).coordination,null);
  await reject(snap(admin,"work","bogus"),"22023","invalid_filter");
  // A large older/later matrix must not hide near-term windows or a reserved/uncertain destination filter.
  for(const [name,offset,status] of [["near",1,"ready"],["reserved",2,"ready"],["v3-uncertain-only",3,"ready"],["future",26,"ready"]]){
   const key=JSON.stringify(["facebook","fb-fixture","pt",name,1]);
   await root.query(`insert into public.vi_distribution_observations(source,source_ref,observed_at,edition_at,identity_key,network,account_key,locale,status,part_count,record)
    values('native',$2,clock_timestamp(),now()+make_interval(hours=>$3),$1,'facebook','fb-fixture','pt',$4,1,public.fixture_receipt('facebook','fb-fixture','pt',$2,$2)||jsonb_build_object('edition_key',$2::text,'status',$4::text,'reason','none'))`,[key,name,offset,status]);
   await root.query(`insert into vi_ops.route(destination_key,owner_id,slot_start,slot_end,tz,next_action,revision_sha,reserved_by,reserved_until)
    values($1,$2,now()+make_interval(hours=>$3),now()+make_interval(hours=>$3)+interval '30 minutes','America/Sao_Paulo','Fixture',$4,
      case when $5 in ('reserved','v3-uncertain-only') then $2::uuid end,
      case when $5='v3-uncertain-only' then now()-interval '1 minute' when $5='reserved' then now()+interval '1 minute' end)`,[key,id(3),offset,"a".repeat(64),name]);
   await root.query("insert into vi_ops.approval(destination_key,revision_sha,actor,rationale) values($1,$2,$3,'Fixture QA')",[key,"a".repeat(64),id(1)]);
  }
  await root.query(`insert into public.vi_distribution_observations(source,source_ref,observed_at,edition_at,identity_key,network,account_key,locale,status,part_count,record)
   select 'native','far-'||n,clock_timestamp(),now()+interval '72 hours',jsonb_build_array('facebook','fb-fixture','pt','far-'||n,1)::text,'facebook','fb-fixture','pt','ready',1,
     public.fixture_receipt('facebook','fb-fixture','pt','far-'||n,'far-'||n)||jsonb_build_object('status','ready','reason','none') from generate_series(1,110)n`);
  const dist=await snap(admin,"distribution");
  assert.equal(dist.destinations.length,100);assert.ok(!dist.destinations.some(d=>d.edition_key==="near"));
  assert.equal(dist.coordination.agent_grants,1);assert.equal(dist.coordination.agents_with_grants,1);assert.equal(dist.coordination.routed,4);assert.ok(dist.coordination.planned>=114);
  assert.equal(dist.readiness.find(r=>r.hours===0).slots,3);
  assert.equal(dist.readiness.find(r=>r.hours===0).ready,1);
  assert.equal(dist.readiness.find(r=>r.hours===24).ready,1);
  assert.equal((await snap(admin,"distribution","all",1,null,"reserved")).destinations[0].effective_status,"reserved");
  const uncertain=await snap(admin,"recovery","all",1,null,"uncertain",null,"v3-uncertain-only");
  assert.equal(uncertain.distribution.recovery,1);assert.equal(uncertain.pagination.destination_total,1);assert.equal(uncertain.destinations[0].effective_status,"uncertain");
  const records=async()=>JSON.stringify((await root.query("select (select count(*) from vi_ops.work) work,(select count(*) from vi_ops.event) events,(select count(*) from public.vi_distribution_observations) receipts,(select writes_enabled from vi_ops.gate) gate")).rows);
  const before=await records();await snap(admin,"calendar");await snap(agent);assert.equal(await records(),before);
  await assume(agent,null,"anon");await reject(snap(agent),"42501");
  await root.query(rollback);assert.equal(await records(),before);await reject(snap(admin),"42883");
  assert.ok((await admin.query("select public.vi_ops_snapshot_v2(p_view=>'work') data")).rows[0].data.work.length);
 } finally {await Promise.all([root.end(),admin.end(),agent.end()]);}
});
