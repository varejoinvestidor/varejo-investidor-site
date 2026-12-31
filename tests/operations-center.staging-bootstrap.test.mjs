// Disposable PostgreSQL only; never contacts a Supabase or Vercel service.
import {Client} from "pg";
import assert from "node:assert/strict";
import test from "node:test";
import {buildStagingBootstrap,sourceFiles} from "../scripts/prepare-operations-staging.mjs";
const url=new URL(process.env.VI_OPS_TEST_DATABASE_URL??"postgresql://agent@127.0.0.1:55495/ops_fixture");
assert.ok(["127.0.0.1","localhost"].includes(url.hostname)&&url.pathname==="/ops_fixture");
const marker="00000000-0000-4000-8000-000000000001";
const projectRef="qa000000000000000000"; // fake reference, no hosted project.
const {sql,manifest}=buildStagingBootstrap({marker,projectRef});
test("Bundle is deterministic, scoped to a confirmed QA ref, and references reviewed migrations",()=>{
 assert.equal(manifest.files.length,11);
 assert.match(sql,/create policy "Staff read publisher media"/);
 assert.doesNotMatch(sql,/create policy "Public read publisher media"|alter policy "Public read publisher media"/);
 assert.deepEqual(manifest.files.map(f=>f.path),sourceFiles);
 assert.equal(buildStagingBootstrap({marker,projectRef}).sql,sql);
 assert.match(manifest.sourceDigest,/^[0-9a-f]{64}$/);
 for(const f of manifest.files)assert.match(f.sha256,/^[0-9a-f]{64}$/);
 assert.throws(()=>buildStagingBootstrap({projectRef:""}),/approved staging project ref/);
 assert.throws(()=>buildStagingBootstrap({projectRef:"' OR 1=1 --"}),/approved staging project ref/);
 assert.throws(()=>buildStagingBootstrap({projectRef,marker:"' OR 1=1 --"}),/Invalid staging receipt/);
});
test("Atomic staging bootstrap rejects existing application, Auth and Storage data; preserves gates and least privileges",async()=>{
 const c=new Client({connectionString:url.href});await c.connect();
 const q=(s,v=[])=>c.query(s,v);
 const n=async(s,v=[])=>Number((await q(s,v)).rows[0].n);
 const denied=async(code)=>{await assert.rejects(q(sql),e=>e.code===code);await q("rollback");};
 const assume=async(id,role="authenticated")=>{await q("reset role");await q("set role "+role);await q("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.role',$2,false)",[id??"",role]);};
 try{
  assert.equal(await n("select count(*) n from pg_tables where schemaname in ('public','auth','storage')"),0);
  // Platform fixture only, without default grants to new public tables, as
  // in fresh managed projects requiring explicit API grants.
  await q(`create role anon;create role authenticated;create role service_role bypassrls;
   create schema auth;create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,raw_user_meta_data jsonb);
   create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
   create function auth.role() returns text language sql stable as $$select nullif(current_setting('request.jwt.claim.role',true),'')$$;
   grant usage on schema auth to anon,authenticated,service_role;
   create schema storage;create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
   create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text references storage.buckets(id),name text);
   alter table storage.objects enable row level security;
   grant usage on schema storage to anon,authenticated,service_role;
   grant select,insert,update,delete on storage.objects to anon,authenticated,service_role;`);
  await q("create table public.fixture_existing(id int);insert into public.fixture_existing values(1)");
  await denied("55000");
  assert.equal(await n("select count(*) n from public.fixture_existing"),1);
  await q("drop table public.fixture_existing;create function public.fixture_existing() returns int language sql as $$select 1$$");
  await denied("55000");
  assert.equal(await n("select public.fixture_existing() n"),1);
  await q("drop function public.fixture_existing()");
  const id="00000000-0000-0000-0000-000000000002";
  await q("insert into auth.users values($1,'fixture@example.test',now(),'{}')",[id]);await denied("55000");
  assert.equal(await n("select count(*) n from auth.users"),1);await q("delete from auth.users where id=$1",[id]);
  await q("insert into storage.buckets values('fixture-existing','fixture-existing',false,null,null)");await denied("55000");
  assert.equal(await n("select count(*) n from storage.buckets"),1);await q("delete from storage.buckets where id='fixture-existing'");
  // Induced failure after all sources demonstrates that even native bootstrap
  // and storage changes are rolled back by the single enclosing transaction.
  const injected=sql.replace("notify pgrst, 'reload schema';","select 1/0;");
  assert.notEqual(injected,sql);await assert.rejects(q(injected),e=>e.code==="22012");await q("rollback");
  assert.equal(await n("select count(*) n from pg_namespace where nspname in ('vi_ops','vi_ops_stage')"),0);
  assert.equal(await n("select count(*) n from storage.buckets"),0);
  assert.equal(await n("select count(*) n from pg_tables where schemaname='public'"),0);
  await q(sql);await denied("55000");
  const receipt=(await q("select project_ref,marker::text,source_digest from vi_ops_stage.receipt")).rows[0];
  assert.deepEqual(receipt,{project_ref:projectRef,marker,source_digest:manifest.sourceDigest});
  assert.equal(await n("select count(*) n from vi_ops.gate where writes_enabled"),0);
  assert.equal(await n("select count(*) n from public.vi_editorial_gate where enabled"),0);
  assert.equal(await n("select count(*) n from public.vi_distribution_gate where import_enabled"),0);
  assert.equal(await n("select count(*) n from storage.buckets where id='partners-private' and not public"),1);
  assert.equal(await n("select count(*) n from pg_policies where schemaname='storage' and tablename='objects' and policyname='Staff read publisher media' and roles=ARRAY['authenticated']::name[] and cmd='SELECT'"),1);
  assert.equal(await n("select count(*) n from pg_policies where schemaname='storage' and tablename='objects' and policyname='Public read publisher media'"),0);
  assert.equal(await n("select count(*) n from pg_trigger where tgname='on_auth_user_created' and not tgisinternal"),0);
  assert.equal(await n("select count(*) n from pg_class c join pg_namespace s on s.oid=c.relnamespace where s.nspname in ('public','vi_ops','vi_ops_stage') and c.relkind in ('r','p') and not c.relrowsecurity"),0);
  await q("insert into auth.users values($1,'fixture@example.test',now(),'{\"role\":\"admin\"}')",[id]);
  assert.equal(await n("select count(*) n from public.profiles"),0);
  await q("insert into public.articles(title,slug,language,status,published_at) values('Draft fixture','draft-fixture','pt','draft',null),('Published fixture','published-fixture','pt','published',now())");
  await assume(id);
  assert.equal(await n("select count(*) n from public.profiles"),0);
  assert.equal(await n("select count(*) n from public.articles"),1);
  await assert.rejects(q("select * from vi_ops_stage.receipt"),e=>e.code==="42501");
  await assert.rejects(q("select public.vi_ops_snapshot()"),e=>e.code==="42501");
  await assume(null,"anon");assert.equal(await n("select count(*) n from public.articles"),1);
  await assert.rejects(q("select * from public.profiles"),e=>e.code==="42501");
  console.log("PASS empty-only gate; refusal of existing app/users/storage; atomic rollback; 3 gates off; private receipt; API least privileges");
 }finally{await c.end();}
});
