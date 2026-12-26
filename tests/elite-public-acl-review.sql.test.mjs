import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
test('Elite table raw fields inaccessible to non-staff; server role and editor preserve data',async()=>{
 const db=new PGlite();
 try{
 await db.exec(`create role anon; create role authenticated; create role service_role bypassrls; create schema auth;
 create table profiles(id uuid primary key,role text);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 insert into profiles values ('00000000-0000-0000-0000-000000000001','admin'),('00000000-0000-0000-0000-000000000002','editor'),('00000000-0000-0000-0000-000000000003','affiliate');
 create function is_elite_editor() returns boolean security definer language sql stable set search_path=public as $$select exists(select 1 from profiles where id=auth.uid() and role in('admin','editor'))$$;
 grant usage on schema public to anon,authenticated,service_role;
 create table elite_operations(id uuid primary key, show_public boolean, sort_order int,updated_at timestamptz,take_price numeric,stop_price numeric);
 alter table elite_operations enable row level security;
 create policy "Public read elite operations" on elite_operations for select to anon,authenticated using(show_public);
 create policy "Staff manage elite operations" on elite_operations for all to authenticated using(is_elite_editor()) with check(is_elite_editor());
 grant select on elite_operations to anon,authenticated; grant insert,update,delete on elite_operations to authenticated;
 insert into elite_operations values ('00000000-0000-0000-0000-000000000010',true,0,now(),11,9),('00000000-0000-0000-0000-000000000011',false,1,now(),21,19);`);
 const acl=readFileSync(new URL('../reports/elite-public-acl-review.sql',import.meta.url),'utf8');
 await db.exec(acl);await db.exec(acl);
 const set=async(role,id='')=>db.exec(`reset role; set role ${role}; select set_config('request.jwt.claim.sub','${id}',false);`);
 await set('anon');await assert.rejects(()=>db.exec('select take_price,stop_price from elite_operations'));
 await set('authenticated','00000000-0000-0000-0000-000000000003');
 assert.equal((await db.query('select count(*)::int n from elite_operations')).rows[0].n,0);
 for(const id of ['00000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000002']){
 await set('authenticated',id);assert.equal((await db.query('select count(*)::int n from elite_operations')).rows[0].n,2);
 }
 await set('service_role');assert.equal((await db.query('select count(*)::int n from elite_operations where show_public=true')).rows[0].n,1);
 }finally{await db.close()}
})
