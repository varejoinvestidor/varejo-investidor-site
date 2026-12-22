import fs from "node:fs";
const {PGlite}=await import(process.env.PGLITE_MODULE??"@electric-sql/pglite");
import assert from "node:assert/strict";
const sql = (path) => fs.readFileSync(new URL(path,import.meta.url),"utf8");
const db = new PGlite();
try {
  await db.exec("create role anon; create role authenticated; create role service_role; create function public.is_publisher_admin() returns boolean language sql as $$select false$$");
  await db.exec(sql("../supabase/migrations/20260318120000_vi_analytics.sql"));
  await db.exec(sql("../supabase/migrations/20260319120000_vi_analytics_regions.sql"));
  await db.query("select public.record_site_analytics_event('page_view','/artigos/pauta-antiga', null, null, null, 'pt', 'https://example.test/legacy', 'old-browser')");
  const legacyBefore = (await db.query("select to_jsonb(e) as item from public.site_analytics_events e")).rows[0].item;
  const migrate = sql("../supabase/migrations/20261222091500_vi_visits_preparation.sql");
  await db.exec(migrate);
  await db.exec(migrate);
  const legacyAfter = (await db.query("select to_jsonb(e) - array['visit_id','visit_country_code','country_source','utm_source','utm_medium','utm_campaign'] as item from public.site_analytics_events e")).rows[0].item;
  assert.deepEqual(legacyAfter,legacyBefore);
  const range = "('2000-01-01','2100-01-01')";
  assert.deepEqual((await db.query("select * from public.analytics_visit_summary_v2"+range)).rows[0],{
    observed_visits:null,tagged_page_views:0,all_page_views:1
  });
  const signWrite = "public.record_site_analytics_visit_v2(uuid,text,text,text,text,text,text,text)";
  const signRead = "public.analytics_visit_summary_v2(timestamptz,timestamptz)";
  for (const f of [signWrite,signRead]) {
    for (const role of ["anon","authenticated"]) {
      assert.equal((await db.query("select has_function_privilege($1,$2,'EXECUTE') as b",[role,f])).rows[0].b,false);
    }
    assert.equal((await db.query("select has_function_privilege($1,$2,'EXECUTE') as b",["service_role",f])).rows[0].b,true);
  }
  await db.exec("set role anon");
  await assert.rejects(db.query("select * from public.analytics_visit_summary_v2"+range),/permission denied/i);
  await db.exec("reset role; set role service_role");
  const a = "00000000-0000-4000-8000-000000000001", b = "00000000-0000-4000-8000-000000000002";
  await db.query("select public.record_site_analytics_visit_v2($1,$2,$3,$4,$5,$6,$7)",[a,"/artigos","BR","timezone","facebook","social","artigos"]);
  await db.query("select public.record_site_analytics_visit_v2($1,$2,$3,$4,$5,$6,$7)",[a,"/formacao","US","source-injected","mail@example.test","+55 11999999999","mercado"]);
  await db.query("select public.record_site_analytics_visit_v2($1,$2,$3,$4)",[b,"/","PT","cdn"]);
  await assert.rejects(db.query("select public.record_site_analytics_visit_v2($1,$2)",[a,"/artigos?email=person@site.test"]),/invalid v2 visit/i);
  await assert.rejects(db.query("select public.record_site_analytics_visit_v2($1,$2)",["00000000-0000-0000-0000-000000000001","/artigos"]),/invalid v2 visit/i);
  assert.deepEqual((await db.query("select * from public.analytics_visit_summary_v2"+range)).rows[0],{
    observed_visits:2,tagged_page_views:3,all_page_views:4
  });
  await db.exec("reset role");
  const v = (await db.query("select * from public.site_analytics_events where path='/formacao'")).rows[0];
  assert.equal(v.utm_source,null); assert.equal(v.utm_medium,null); assert.equal(v.utm_campaign,null);
  assert.equal(v.session_id,null); assert.equal(v.referrer,null); assert.equal(v.visit_country_code,null); assert.equal(v.country_source,"unknown");
  const geo = (await db.query("select country_source,visit_country_code,utm_campaign from public.site_analytics_events where path='/artigos'")).rows[0];
  assert.deepEqual(geo,{country_source:"timezone",visit_country_code:"BR",utm_campaign:"artigos"});
  await db.query("select public.record_site_analytics_event('page_view','/novo-legado')");
  assert.equal((await db.query("select count(*)::int as n from public.site_analytics_events where visit_id is null")).rows[0].n,2);
  const disable = sql("../docs/vi-visits-disable.sql");
  await db.exec(disable); await db.exec(disable);
  for (const f of [signWrite,signRead]) {
    assert.equal((await db.query("select has_function_privilege($1,$2,'EXECUTE') as b",["service_role",f])).rows[0].b,false);
  }
  assert.equal((await db.query("select count(*)::int as n from public.site_analytics_events")).rows[0].n,5);
  await db.query("select public.record_site_analytics_event('page_view','/legado-pos-desativacao')");
  console.log("PGlite: schema twice, preserved legacy row/RPC, fail-closed path and UUID, UTM controls, provenance, counts, ACL and non-destructive disable passed");
} finally {
  await db.close();
}

