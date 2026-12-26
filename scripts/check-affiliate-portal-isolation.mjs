/*
 * Isolated PostgreSQL/WASM test; no external calls or real data.
 * Supply PGLITE_MODULE as path to installed package entry (or install @electric-sql/pglite in a temporary environment).
 */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(process.env.PGLITE_MODULE).href:'@electric-sql/pglite');
const db=new PGlite();
const ids={admin:'10000000-0000-4000-8000-000000000001',a:'20000000-0000-4000-8000-000000000002',b:'30000000-0000-4000-8000-000000000003',unverified:'40000000-0000-4000-8000-000000000004',outsider:'50000000-0000-4000-8000-000000000005',editor:'60000000-0000-4000-8000-000000000006'};
await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
create schema auth; grant usage on schema auth to anon,authenticated,service_role;
create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,raw_user_meta_data jsonb default '{}'::jsonb);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
create table public.profiles(id uuid primary key,email text,role text);
create function auth.role() returns text language sql stable as $$select current_setting('request.jwt.claim.role',true)$$;
create function public.is_publisher_admin() returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from public.profiles where id=auth.uid() and role='admin')$$;
grant select,update on public.profiles to authenticated; grant select,update on public.profiles to service_role;
`);
for(const [k,id] of Object.entries(ids))await db.query('insert into auth.users(id,email,email_confirmed_at) values($1,$2,$3)',[id,k+'@example.invalid',k==='unverified'?null:new Date().toISOString()]);
await db.query("insert into profiles values($1,'admin@example.invalid','admin'),($2,'editor@example.invalid','editor')",[ids.admin,ids.editor]);
let passed=0;
const portalSql=await fs.readFile('supabase/migrations/20261226130000_affiliate_portal.sql','utf8');
await db.exec(`create function public.handle_new_user() returns trigger language plpgsql security definer set search_path='' as $$
begin insert into public.profiles values(new.id,new.email,coalesce(new.raw_user_meta_data->>'role','author'));return new;end;$$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();`);

async function role(r,id=''){await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub',$1,false), set_config('request.jwt.claim.role',$2,false)",[id,r]);await db.exec('set role '+r);}
async function scalar(sql,values=[]){let r=await db.query(sql,values);return Object.values(r.rows[0])[0];}
async function check(name,f){await f();passed++;console.log('PASS',name);}
async function deny(sql,values=[]){await assert.rejects(()=>db.query(sql,values));}
await check('legacy auth provisioning blocks portal migration',()=>assert.rejects(db.exec(portalSql),/Legacy Auth provisioning/));
await db.exec(await fs.readFile('supabase/migrations/20261207180000_publisher_profile_provisioning.sql','utf8'));
await check('existing staff profiles preserved',async()=>assert.equal(await scalar('select count(*)::int from public.profiles'),2));
await check('new auth identity with admin in user metadata does not receive staff access',async()=>{const x='70000000-0000-4000-8000-000000000007';await db.query("insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values($1,'security-fixture@example.invalid',now(),$2::jsonb)",[x,JSON.stringify({role:"admin"})]);assert.equal(await scalar('select count(*)::int from public.profiles where id=$1',[x]),0);});
await role('authenticated',ids.editor);
await check('staff role self-escalation blocked',()=>deny("update public.profiles set role='admin' where id=$1",[ids.editor]));
await role('service_role');
await check('service role may preserve authorized staff role',async()=>{await db.query("update public.profiles set role='reviewer' where id=$1",[ids.editor]);await db.query("update public.profiles set role='editor' where id=$1",[ids.editor]);});
await db.exec('reset role');await db.exec(portalSql);
await db.exec(await fs.readFile('supabase/migrations/20261226143000_affiliate_portal_performance.sql','utf8'));
await db.exec(await fs.readFile('supabase/migrations/20261226144000_affiliate_portal_optional_steps.sql','utf8'));
await db.exec(await fs.readFile('supabase/migrations/20261201190000_partners_portal.sql','utf8'));
await db.exec(await fs.readFile('supabase/migrations/20261226144100_partners_commercial_review.sql','utf8'));
await db.exec(await fs.readFile('supabase/migrations/20261226144200_affiliate_portal_step_review_revision.sql','utf8'));
const commercialRevision=await scalar('select updated_at::text from partners_settings where id=1');
await role('authenticated',ids.editor);
await check('editor has no direct commercial write RPC',()=>deny("select partners_review_commercial_split($1,$2,40,20,40,'test')",[ids.editor,commercialRevision]));
await role('service_role');
await check('service invocation rejects editor identity',()=>deny("select partners_review_commercial_split($1,$2,39,21,40,'test')",[ids.editor,commercialRevision]));
await check('commercial rules reject invalid sum and no-op',async()=>{
 assert.equal(await scalar("select partners_review_commercial_split($1,$2,40,20,41,'test')",[ids.admin,commercialRevision]),false);
 assert.equal(await scalar("select partners_review_commercial_split($1,$2,40,20,40,'test')",[ids.admin,commercialRevision]),false);
});
await check('direction changes exact revision atomically and rejects stale version',async()=>{
 assert.equal(await scalar("select partners_review_commercial_split($1,$2,39,21,40,'fixture only')",[ids.admin,commercialRevision]),true);
 assert.equal(await scalar("select partners_review_commercial_split($1,$2,40,20,40,'stale')",[ids.admin,commercialRevision]),false);
});
await db.exec('reset role');
await check('commercial change creates exactly one history row and actor audit',async()=>{
 assert.equal(await scalar('select count(*)::int from partners_commission_rules'),2);
 assert.equal(await scalar("select snapshot->>'actor_id' from partners_audit_logs where entity='commercial'"),ids.admin);
});

await check('optional steps never block required manual pilot; budget mandatory',async()=>{assert.deepEqual(await scalar("select affiliate_portal_step_dependencies('s08')"),['s05','s07']);assert.deepEqual(await scalar("select affiliate_portal_step_dependencies('s11')"),['s03','s05','s07','s08','s09']);});
await role('anon');
await check('anon cannot read raw accounts' ,()=>deny('select * from affiliate_portal_accounts'));
await check('anon cannot claim',()=>deny('select affiliate_portal_claim()'));
await check('anon cannot read performance tables or RPC',async()=>{await deny('select * from affiliate_portal_network_metrics');await deny('select * from affiliate_portal_sales_metrics');await deny('select affiliate_portal_my_performance()');});
await role('service_role');
await check('editor cannot register as direction',()=>deny("select affiliate_portal_register($1,'a@example.invalid','A Pessoa','Brasil','pt-BR')",[ids.editor]));
const a=await scalar("select affiliate_portal_register($1,'a@example.invalid','A Pessoa','Brasil','pt-BR')",[ids.admin]);
const b=await scalar("select affiliate_portal_register($1,'b@example.invalid','B Pessoa','Brasil','pt-BR')",[ids.admin]);
const u=await scalar("select affiliate_portal_register($1,'unverified@example.invalid','U Pessoa','Brasil','pt-BR')",[ids.admin]);
await check('duplicate email refused',()=>deny("select affiliate_portal_register($1,'A@example.invalid','Repetido','Brasil','pt-BR')",[ids.admin]));
await check('staff email rejected',()=>deny("select affiliate_portal_register($1,'editor@example.invalid','Editor','Brasil','pt-BR')",[ids.admin]));
await role('authenticated',ids.a);
await check('pending user cannot claim',async()=>assert.equal(await scalar('select affiliate_portal_claim()'),false));
await check('pending workspace is null',async()=>assert.equal(await scalar('select affiliate_portal_my_workspace()'),null));
await check('authenticated raw table denied',()=>deny('select * from affiliate_portal_accounts'));
await check('self approval denied',()=>deny("select affiliate_portal_transition($1,$2,'pending','approve')",[ids.a,a]));
await role('service_role');
await check('direction approves A',async()=>assert.equal(await scalar("select affiliate_portal_transition($1,$2,'pending','approve')",[ids.admin,a]),true));
await check('CAS prevents repeated approval',async()=>assert.equal(await scalar("select affiliate_portal_transition($1,$2,'pending','approve')",[ids.admin,a]),false));
assert.equal(await scalar("select affiliate_portal_transition($1,$2,'pending','approve')",[ids.admin,b]),true);
assert.equal(await scalar("select affiliate_portal_transition($1,$2,'pending','approve')",[ids.admin,u]),true);
await role('authenticated',ids.unverified);
await check('unverified identity cannot claim',async()=>assert.equal(await scalar('select affiliate_portal_claim()'),false));
await role('authenticated',ids.outsider);
await check('unregistered verified identity blocked',async()=>assert.equal(await scalar('select affiliate_portal_claim()'),false));
await role('authenticated',ids.a);
await check('verified approved identity claims own record',async()=>assert.equal(await scalar('select affiliate_portal_claim()'),true));
await check('workspace only minimal own fields and kit not released',async()=>{let w=await scalar('select affiliate_portal_my_workspace()');assert.equal(w.name,'A Pessoa');assert.equal(w.kit_released,false);assert.deepEqual(Object.keys(w).sort(),['country','kit_released','locale','name','steps']);});
await check('own first step submitted',async()=>assert.equal(await scalar("select affiliate_portal_submit_step('s01')"),true));
await check('duplicate step refused',async()=>assert.equal(await scalar("select affiliate_portal_submit_step('s01')"),false));
await check('dependent step blocked',async()=>assert.equal(await scalar("select affiliate_portal_submit_step('s02')"),false));
await check('raw progress cannot be forged',()=>deny("update affiliate_portal_progress set verified_at=now()"));
await check('review RPC inaccessible to affiliate',()=>deny("select affiliate_portal_review_step($1,$2,'s01',true)",[ids.a,a]));
await check('ticket can be opened by approved account',async()=>assert.equal(await scalar("select affiliate_portal_ticket('integracao','Teste sem dados pessoais')"),true));
await check('external link injection denied',async()=>{for(const url of ['https://evil.invalid/abc','https://x.com/alice?token=abc','https://x.com@evil.invalid/abc','javascript:alert(1)'])assert.equal(await scalar("select affiliate_portal_save_network('x',$1)",[url]),false);});
await check('official public profile stored',async()=>assert.equal(await scalar("select affiliate_portal_save_network('x','https://x.com/conta_teste')"),true));
await role('authenticated',ids.b);
await check('approved B independently claims',async()=>assert.equal(await scalar('select affiliate_portal_claim()'),true));
await check('B does not see A data or progress',async()=>{const w=await scalar('select affiliate_portal_my_workspace()');assert.equal(w.name,'B Pessoa');assert.equal(w.steps.length,0);assert.deepEqual(await scalar('select affiliate_portal_my_tickets()'),[]);assert.deepEqual(await scalar('select affiliate_portal_my_networks()'),[]);});
await role('service_role');
await check('direction reviews exactly submitted revision and stale resubmission cannot be accepted',async()=>{
 const old=await scalar("select submitted_at::text from affiliate_portal_progress where account_id=$1 and step_id='s01'",[a]);
 assert.equal(await scalar("select affiliate_portal_review_step_version($1,$2,'s01',$3,false)",[ids.admin,a,old]),true);
 await role('authenticated',ids.a);assert.equal(await scalar("select affiliate_portal_submit_step('s01')"),true);
 await role('service_role');
 const fresh=await scalar("select submitted_at::text from affiliate_portal_progress where account_id=$1 and step_id='s01'",[a]);
 assert.notEqual(old,fresh);
 assert.equal(await scalar("select affiliate_portal_review_step_version($1,$2,'s01',$3,true)",[ids.admin,a,old]),false);
 assert.equal(await scalar("select affiliate_portal_review_step_version($1,$2,'s01',$3,true)",[ids.admin,a,fresh]),true);
});
await check('direction separate kit release',async()=>assert.equal(await scalar("select affiliate_portal_transition($1,$2,'approved','release_kit')",[ids.admin,a]),true));
await role('authenticated',ids.a);
await check('verified step unlocks next and kit',async()=>{let w=await scalar('select affiliate_portal_my_workspace()');assert.equal(w.kit_released,true);assert.ok(w.steps[0].verified_at);assert.equal(await scalar("select affiliate_portal_submit_step('s02')"),true);});
await check('approved manual path completes mandatory gates without optional n8n or additional networks',async()=>{
  for(const step of ['s02','s03','s04','s05','s07','s08','s09','s11','s12','s14']){
    if(step!=='s02') {await role('authenticated',ids.a);assert.equal(await scalar('select affiliate_portal_submit_step($1)',[step]),true);}
    await role('service_role');const revision=await scalar('select submitted_at::text from affiliate_portal_progress where account_id=$1 and step_id=$2',[a,step]);assert.equal(await scalar('select affiliate_portal_review_step_version($1,$2,$3,$4,true)',[ids.admin,a,step,revision]),true);
  }
  await role('authenticated',ids.a);
  const w=await scalar('select affiliate_portal_my_workspace()');assert.equal(w.steps.filter(x=>x.verified_at).length,11);assert.ok(!w.steps.some(x=>['s06','s10','s13'].includes(x.step_id)));
});
await check('all three optional steps remain attainable after mandatory flow',async()=>{
 for(const step of ['s06','s10','s13']){
  await role('authenticated',ids.a);assert.equal(await scalar('select affiliate_portal_submit_step($1)',[step]),true);
  await role('service_role');const revision=await scalar('select submitted_at::text from affiliate_portal_progress where account_id=$1 and step_id=$2',[a,step]);assert.equal(await scalar('select affiliate_portal_review_step_version($1,$2,$3,$4,true)',[ids.admin,a,step,revision]),true);
 }
 await role('authenticated',ids.a);assert.equal((await scalar('select affiliate_portal_my_workspace()')).steps.filter(s=>s.verified_at).length,14);
});
await check('all eight official network destinations can be registered, no actual accounts created',async()=>{
 const urls={facebook:'https://facebook.com/fixture',x:'https://x.com/conta_teste',instagram:'https://instagram.com/fixture',threads:'https://threads.com/@fixture',youtube:'https://youtube.com/@fixture',binance:'https://binance.com/pt/square/profile/fixture',whatsapp_formiga:'https://whatsapp.com/channel/ExampleFormiga',whatsapp_lobo:'https://whatsapp.com/channel/ExampleLobo'};
 for(const [network,url] of Object.entries(urls))assert.equal(await scalar("select affiliate_portal_save_network($1,$2)",[network,url]),true);
 assert.equal((await scalar('select affiliate_portal_my_networks()')).length,8);
 assert.equal(await scalar("select affiliate_portal_save_network('whatsapp_formiga','https://chat.whatsapp.com/PrivateFixture')"),false);
});
await check('support ticket follows admin triage, waiting and resolution, with stale decisions refused',async()=>{
 const ticket=(await scalar('select affiliate_portal_my_tickets()'))[0];
 await role('service_role');
 assert.equal(await scalar("select affiliate_portal_review_ticket($1,$2,'open','triage')",[ids.admin,ticket.id]),true);
 assert.equal(await scalar("select affiliate_portal_review_ticket($1,$2,'open','resolved')",[ids.admin,ticket.id]),false);
 assert.equal(await scalar("select affiliate_portal_review_ticket($1,$2,'triage','waiting_affiliate')",[ids.admin,ticket.id]),true);
 assert.equal(await scalar("select affiliate_portal_review_ticket($1,$2,'waiting_affiliate','resolved')",[ids.admin,ticket.id]),true);
 await role('authenticated',ids.a);
 assert.equal((await scalar('select affiliate_portal_my_tickets()'))[0].state,'resolved');
});
const period=await scalar("select date_trunc('month',current_date)::date::text");
await check('affiliate reports own registered network monthly',async()=>assert.equal(await scalar("select affiliate_portal_report_network('x',$1,100,200,15,20,3)",[period]),true));
await check('affiliate reports own BRL monthly sales, no automatic payout',async()=>assert.equal(await scalar("select affiliate_portal_report_sales($1,'BRL','monthly',4,2,98400,null)",[period]),true));
await check('metric records are self-reported not verified and lack other identities',async()=>{const v=await scalar('select affiliate_portal_my_performance()');assert.equal(v.networks[0].review_state,'reported');assert.equal(v.networks[0].followers,100);assert.equal(v.sales[0].review_state,'reported');assert.equal(v.sales[0].paid_commission_cents,null);assert.ok(!('account_id' in v.networks[0]));});
await check('unknown network and future period refused',async()=>{assert.equal(await scalar("select affiliate_portal_report_network('unknown',$1,100,200,15,20,3)",[period]),false);assert.equal(await scalar("select affiliate_portal_report_network('x',(date_trunc('month',current_date)+interval '1 month')::date,100,200,15,20,3)"),false);});
await check('negative and invalid sales amounts refused',()=>deny("select affiliate_portal_report_sales($1,'BRL','monthly',-1,2,98400,null)",[period]));
await check('affiliate cannot access or directly forge raw metric state',async()=>{await deny("select * from affiliate_portal_network_metrics");await deny("update affiliate_portal_sales_metrics set review_state='verified'");await deny("select affiliate_portal_review_metric($1,'network',$2,now(),true)",[ids.a,a]);});
await role('authenticated',ids.b);
await check('B cannot see any A performance data',async()=>assert.deepEqual(await scalar('select affiliate_portal_my_performance()'),{networks:[],sales:[]}));
await role('service_role');
const net=(await db.query("select id,updated_at::text as revision from affiliate_portal_network_metrics where account_id=$1",[a])).rows[0];
const sale=(await db.query("select id,updated_at::text as revision from affiliate_portal_sales_metrics where account_id=$1",[a])).rows[0];
await check('editor cannot verify affiliate metrics',()=>deny("select affiliate_portal_review_metric($1,'network',$2,$3,true)",[ids.editor,net.id,net.revision]));
await check('direction verifies network and sales exact submitted revision',async()=>{assert.equal(await scalar("select affiliate_portal_review_metric($1,'network',$2,$3,true)",[ids.admin,net.id,net.revision]),true);assert.equal(await scalar("select affiliate_portal_review_metric($1,'sales',$2,$3,true)",[ids.admin,sale.id,sale.revision]),true);});
await check('stale review cannot be repeated',async()=>assert.equal(await scalar("select affiliate_portal_review_metric($1,'network',$2,$3,true)",[ids.admin,net.id,net.revision]),false));
await role('authenticated',ids.a);
await check('identical network resubmission preserves verification',async()=>{assert.equal(await scalar("select affiliate_portal_report_network('x',$1,100,200,15,20,3)",[period]),true);assert.equal((await scalar('select affiliate_portal_my_performance()')).networks[0].review_state,'verified');});
await check('changed network report invalidates verification and remains isolated',async()=>{assert.equal(await scalar("select affiliate_portal_report_network('x',$1,120,240,21,25,4)",[period]),true);let v=await scalar('select affiliate_portal_my_performance()');assert.equal(v.networks[0].review_state,'reported');assert.equal(v.networks[0].followers,120);assert.equal(v.sales[0].review_state,'verified');});
await role('service_role');
const netUpdated=(await db.query("select id,updated_at::text as revision from affiliate_portal_network_metrics where account_id=$1",[a])).rows[0];
await check('direction can return a report without verifying it',async()=>assert.equal(await scalar("select affiliate_portal_review_metric($1,'network',$2,$3,false)",[ids.admin,netUpdated.id,netUpdated.revision]),true));
await role('authenticated',ids.a);
await check('returned report can resubmit same numbers for new verification',async()=>{assert.equal(await scalar("select affiliate_portal_report_network('x',$1,120,240,21,25,4)",[period]),true);assert.equal((await scalar('select affiliate_portal_my_performance()')).networks[0].review_state,'reported');});
await role('service_role');
await check('direction suspends and revokes kit',async()=>assert.equal(await scalar("select affiliate_portal_transition($1,$2,'approved','suspend')",[ids.admin,a]),true));
await role('authenticated',ids.a);
await check('suspension immediately denies session reads and writes',async()=>{assert.equal(await scalar('select affiliate_portal_my_workspace()'),null);assert.equal(await scalar('select affiliate_portal_my_tickets()'),null);assert.equal(await scalar('select affiliate_portal_my_networks()'),null);assert.equal(await scalar("select affiliate_portal_submit_step('s03')"),false);assert.equal(await scalar("select affiliate_portal_ticket('outro','Teste de bloqueio')"),false);assert.equal(await scalar('select affiliate_portal_my_performance()'),null);assert.equal(await scalar("select affiliate_portal_report_sales($1,'USD','monthly',1,0,3000,null)",[period]),false);});
await role('authenticated',ids.b);
await check('suspension A does not affect B',async()=>assert.equal((await scalar('select affiliate_portal_my_workspace()')).name,'B Pessoa'));
await role('service_role');
assert.equal(await scalar("select affiliate_portal_transition($1,$2,'suspended','approve')",[ids.admin,a]),true);
await role('authenticated',ids.a);
await check('reactivation never silently releases kit',async()=>assert.equal((await scalar('select affiliate_portal_my_workspace()')).kit_released,false));
await db.exec('reset role');await db.query("update auth.users set email='changed@example.invalid' where id=$1",[ids.a]);await role('authenticated',ids.a);
await check('changed verified email cannot access bound record',async()=>assert.equal(await scalar('select affiliate_portal_my_workspace()'),null));
await role('authenticated',ids.admin);
await check('Publisher staff cannot claim member identity',async()=>assert.equal(await scalar('select affiliate_portal_claim()'),false));
await db.exec(`reset role; create schema storage; grant usage on schema storage to anon,authenticated,service_role;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(bucket_id text,name text);
alter table storage.objects enable row level security;
grant select,insert,update,delete on storage.objects to anon,authenticated,service_role;
create policy overly_broad_legacy on storage.objects for all to anon,authenticated using (true) with check (true);
`);
await db.exec(await fs.readFile('supabase/migrations/20261226130100_affiliate_private_materials.sql','utf8'));
await check('material bucket explicitly private',async()=>assert.equal(await scalar("select public from storage.buckets where id='partners-private'"),false));
await role('service_role');
await db.exec("insert into storage.objects values('partners-private','release/v1/implantacao.pdf'),('other','public.png')");
await role('anon');
await check('anonymous storage listing cannot reveal private files',async()=>assert.equal(await scalar("select count(*)::int from storage.objects where bucket_id='partners-private'"),0));
await role('authenticated',ids.b);
await check('authenticated raw storage read blocked even with legacy broad policy',async()=>assert.equal(await scalar("select count(*)::int from storage.objects where bucket_id='partners-private'"),0));
await check('authenticated cannot add private file',()=>deny("insert into storage.objects values('partners-private','forged.pdf')"));
await check('existing other buckets unaffected',async()=>assert.equal(await scalar("select count(*)::int from storage.objects where bucket_id='other'"),1));
await role('service_role');
await check('authorized backend can read material metadata',async()=>assert.equal(await scalar("select count(*)::int from storage.objects where bucket_id='partners-private'"),1));
await db.close();
console.log(`${passed}/${passed} isolated SQL security tests passed; no production, no real accounts.`);
