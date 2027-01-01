// PostgreSQL-only integration with repository Publisher, affiliate and Storage
// policy migrations (managed Auth/Storage API schemas simulated). Never production.
import {Client} from "pg";
import {readFileSync} from "node:fs";
import {randomUUID} from "node:crypto";
import assert from "node:assert/strict";
import test from "node:test";
const url=new URL(process.env.VI_OPS_TEST_DATABASE_URL??"postgresql://agent@127.0.0.1:55495/ops_fixture");
assert.ok(["127.0.0.1","localhost"].includes(url.hostname)&&url.pathname==="/ops_fixture");
const files=[
 "supabase/migrations/20260308120000_publisher_foundation.sql",
 "supabase/migrations/20260308120001_storage_publisher_media.sql",
 "supabase/migrations/20261207180000_publisher_profile_provisioning.sql",
 "supabase/migrations/20261222090000_publisher_storage_select_and_trigger_path.sql",
 "supabase/migrations/20261226130000_affiliate_portal.sql",
 "supabase/migrations/20261226130100_affiliate_private_materials.sql",
 "supabase/review/20261228_distribution_observations.sql",
 "supabase/review/20261228_editorial_access.sql",
 "supabase/review/20261228_video_inventory.sql",
 "supabase/review/20261228_video_production_guard.sql",
 "supabase/review/20261230_operational_center.sql"
];
const ids=Array.from({length:6},(_,i)=>"00000000-0000-0000-0000-00000000000"+(i+1));
test("Publisher foundation + affiliate and storage policies + ops in disposable PostgreSQL",async()=>{
 const c=new Client({connectionString:url.href});await c.connect();
 const q=(s,v=[])=>c.query(s,v);
 const n=async(s,v=[])=>Number((await q(s,v)).rows[0].n);
 const assume=async(i,role="authenticated")=>{await q("reset role");await q("set role "+role);await q("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.role',$2,false)",[i===null?"":ids[i],role]);};
 const deny=p=>assert.rejects(p,e=>e.code==="42501");
 const command=async(action,target,version,payload)=>(await q("select public.vi_ops_command($1,$2,$3,$4,$5) result",[action,target,version,payload,randomUUID()])).rows[0].result;
 try{
 assert.equal(await n("select count(*) n from pg_tables where schemaname in ('public','auth','storage')"),0);
 // Minimal platform tables and roles only. Real app migrations below supply policy logic.
 await q(`create role anon;create role authenticated;create role service_role bypassrls;
 create schema auth;create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,raw_user_meta_data jsonb);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create function auth.role() returns text language sql stable as $$select nullif(current_setting('request.jwt.claim.role',true),'')$$;
 grant usage on schema auth to anon,authenticated,service_role;
 create schema storage;create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
 create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text references storage.buckets(id),name text);
 alter table storage.objects enable row level security;
 grant usage on schema storage to anon,authenticated,service_role;
 grant select,insert,update,delete on storage.objects to anon,authenticated,service_role;
 -- Simulate permissive historical default API grants; real RLS and revocations must still deny.
 alter default privileges in schema public grant select,insert,update,delete on tables to anon,authenticated,service_role;
 alter default privileges in schema public grant usage,select on sequences to anon,authenticated,service_role;`);
 for(const path of files)await q(readFileSync(path,"utf8"));
 assert.equal(await n("select count(*) n from pg_trigger where tgrelid='auth.users'::regclass and tgname='on_auth_user_created' and not tgisinternal"),0);
 for(let i=0;i<ids.length;i++)await q("insert into auth.users values($1,$2,now(),jsonb_build_object('role','admin'))",[ids[i],"fixture"+i+"@example.test"]);
 assert.equal(await n("select count(*) n from public.profiles"),0,"metadata role must not create a Publisher user");
 await q("insert into public.profiles(id,email,role) values($1,'fixture0@example.test','admin'),($2,'fixture1@example.test','editor')",[ids[0],ids[1]]);
 await q("insert into public.affiliate_portal_accounts(email,name,country,locale,auth_user_id,created_by) values('fixture5@example.test','Affiliate QA','BR','pt',$1,$2)",[ids[5],ids[0]]);
 await q("insert into public.articles(title,slug,language,status,published_at) values('Fixture private draft','private-fixture','pt','draft',null),('Fixture public article','public-fixture','pt','published',now())");
 await q("insert into storage.objects(bucket_id,name) values('publisher-media','fixture-public-cover.png'),('partners-private','fixture-private-material.pdf')");
 // Restrictive partner policy must override a hypothetical older broad permissive rule.
 await q("create policy fixture_legacy_read on storage.objects for select to authenticated using(true)");
 await q("update public.vi_editorial_gate set enabled=true;update public.vi_distribution_gate set import_enabled=true;update vi_ops.gate set writes_enabled=true");
 await assume(0);
 for(const [i,scope,module] of [[2,{network:"facebook",account_key:"fixture-fb",locale:"pt",operation:"receipt"},"distribution"],[3,{network:"site",account_key:"publisher",locale:"pt",operation:"article_draft"},"articles"],[4,{network:"facebook",account_key:"fixture-fb",locale:"pt",operation:"receipt"},"production"]]){
  await q("select public.vi_editorial_configure($1,$2,true,$3,$4)",[ids[i],"Fixture agent",JSON.stringify([scope]),randomUUID()]);
  await command("grant",ids[i],null,{module,enabled:true});
 }
 const w=(key,i,mod,priv=false)=>({title:key,module:mod,owner_id:ids[i],locale:"pt",objective:"Fixture",phase:"QA",criterion:"QA",next_action:"Check fixture",origin_ref:"fixture:"+key,private:priv});
 await command("create_work","fixture-muse",null,w("fixture-muse",2,"distribution"));
 await command("create_work","fixture-articles",null,w("fixture-articles",3,"articles"));
 await command("create_work","fixture-harpia",null,w("fixture-harpia",4,"production"));
 await command("create_work","fixture-private",null,w("fixture-private",0,"reports",true));
 await deny(q("select public.vi_editorial_configure($1,'Affiliate',true,$2,$3)",[ids[5],JSON.stringify([{network:"site",account_key:"publisher",locale:"pt",operation:"article_draft"}]),randomUUID()]));
 await assume(1);await deny(q("update public.profiles set role='admin' where id=$1",[ids[1]]));
 await deny(q("select public.vi_ops_snapshot()"));
 for(const [i,key] of [[2,"fixture-muse"],[3,"fixture-articles"],[4,"fixture-harpia"]]){
  await assume(i);
  assert.equal(await n("select count(*) n from public.profiles"),0);
  assert.equal(await n("select count(*) n from public.articles where status='draft'"),0);
  assert.equal(await n("select count(*) n from public.articles where status='published'"),1);
  assert.equal(await n("select count(*) n from storage.objects where bucket_id='partners-private'"),0);
  await deny(q("insert into storage.objects(bucket_id,name) values('publisher-media','unapproved.png')"));
  await deny(q("select * from public.affiliate_portal_accounts"));
  await deny(q("select * from vi_ops.work"));
  const snap=(await q("select public.vi_ops_snapshot() payload")).rows[0].payload;
  assert.deepEqual(snap.work.map(z=>z.work_key),[key]);
  await deny(q("insert into public.profiles(id,email,role) values($1,'attempt@example.test','admin')",[ids[i]]));
 }
 await assume(5);await deny(q("select public.vi_ops_snapshot()"));
 await assume(null,"anon");await deny(q("select public.vi_ops_snapshot()"));
 await q("reset role");await q("drop policy fixture_legacy_read on storage.objects");
 await assume(2);assert.equal(await n("select count(*) n from storage.objects"),0,"editorial agent may not list public cover bucket");
 await assume(null,"anon");assert.equal(await n("select count(*) n from storage.objects"),0,"anonymous storage listing denied");
 // Read-only direction inventory must be available with gates OFF. It must
 // neither expose sensitive auth fields nor activate any grant or operator.
 await q("reset role");await q("update public.vi_editorial_gate set enabled=false;update vi_ops.gate set writes_enabled=false;update public.vi_distribution_gate set import_enabled=false");
 const before=await n("select count(*) n from public.vi_editorial_audit");
 await assume(0);
 const directory=(await q("select public.vi_editorial_directory() payload")).rows[0].payload;
 assert.equal(directory.enabled,false);assert.equal(directory.agents.length,3);
 assert.doesNotMatch(JSON.stringify(directory),/fixture[0-9]+@example\.test|approved_email|password|raw_user_meta_data/);
 const closed=(await q("select public.vi_ops_snapshot() payload")).rows[0].payload;
 assert.equal(closed.write_enabled,false);assert.equal(closed.grants.length,3);
 for(const i of [1,2,3,4,5]){await assume(i);await deny(q("select public.vi_editorial_directory()"));}
 await assume(null,"anon");await deny(q("select public.vi_editorial_directory()"));
 await q("reset role");
 assert.equal(await n("select count(*) n from public.vi_editorial_audit"),before);
 assert.equal(await n("select count(*) n from public.vi_editorial_gate where enabled"),0);
 assert.equal(await n("select count(*) n from vi_ops.gate where writes_enabled"),0);
 assert.equal(await n("select count(*) n from public.vi_distribution_gate where import_enabled"),0);
 console.log("PASS read-only direction directory with gates OFF; operator and anonymous denial; no audit mutations");
 console.log("PASS real Publisher profile provisioning, metadata escalation, staff guard, exact operational scope, article RLS and Storage policy isolation (platform fixture)");
 }finally{await c.end();}
});
