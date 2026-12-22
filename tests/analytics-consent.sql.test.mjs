import fs from "node:fs";
import assert from "node:assert/strict";
const { PGlite } = await import(process.env.PGLITE_MODULE ?? "@electric-sql/pglite");
const db=new PGlite();
const sql=(p)=>fs.readFileSync(new URL(p,import.meta.url),"utf8");
try {
  await db.exec("create role anon; create role authenticated; create role service_role; create function public.is_publisher_admin() returns boolean language sql as $$select false$$");
  for(const f of ["20260318120000_vi_analytics.sql","20260319120000_vi_analytics_regions.sql","20261222091500_vi_visits_preparation.sql"]) {
    await db.exec(sql("../supabase/migrations/"+f));
  }
  const rollout=sql("../supabase/migrations/20261222092000_vi_measurement_consent_rollout.sql");
  await db.exec(rollout); await db.exec(rollout);
  for(const sig of ["record_site_analytics_action_v2(uuid,text,text)","analytics_visit_breakdown_v2(timestamptz,timestamptz)","prune_site_analytics_v2_90d()"]) {
    const rows=(await db.query("select has_function_privilege('anon',$1,'EXECUTE') a, has_function_privilege('authenticated',$1,'EXECUTE') u, has_function_privilege('service_role',$1,'EXECUTE') s",["public."+sig])).rows;
    assert.deepEqual(rows,[{a:false,u:false,s:true}]);
  }
  await db.exec("set role service_role");
  const bounds="(now()-interval '89 days',now()+interval '1 minute')";
  for(let i=1;i<=5;i++){
    const id="00000000-0000-4000-8000-00000000000"+i;
    await db.query("select public.record_site_analytics_visit_v2($1,'/artigos','PK','timezone','facebook','social','artigos','ur')",[id]);
    await db.query("select public.record_site_analytics_action_v2($1,'/artigos','artigos_lobo_banner')",[id]);
  }
  const id="00000000-0000-4000-8000-000000000006";
  await db.query("select public.record_site_analytics_visit_v2($1,'/','BR','cdn',null,null,null)",[id]);
  await assert.rejects(db.query("select public.record_site_analytics_action_v2($1,'/private/nested','artigos_lobo_banner')",[id]),/invalid v2 action/i);
  await assert.rejects(db.query("select public.record_site_analytics_action_v2($1,'/','jane@example.invalid')",[id]),/invalid v2 action/i);
  const b=(await db.query("select public.analytics_visit_breakdown_v2"+bounds+" as r")).rows[0].r;
  assert.deepEqual(b.countries,[{country_code:"PK",provenance:"timezone",observed_visits:5}]);
  assert.deepEqual(b.utms,[{utm_source:"facebook",utm_medium:"social",utm_campaign:"artigos",observed_visits:5}]);
  assert.deepEqual(b.locales,[{locale:"ur",observed_visits:5}]);
  assert.deepEqual(b.actions,[{action:"artigos_lobo_banner",clicks:5,observed_visits:5}]);
  assert.ok(!JSON.stringify(b).includes(id));
  assert.deepEqual((await db.query("select public.analytics_visit_breakdown_v2(now()-interval '91 days',now()) as r")).rows[0].r,{countries:[],locales:[],utms:[],actions:[]});
  await db.exec("reset role");
  await db.exec("insert into public.site_analytics_events(kind,path,occurred_at) values ('page_view','/historico',now()-interval '100 days')");
  await db.query("insert into public.site_analytics_events(kind,path,occurred_at,visit_id) values ('page_view','/artigos',now()-interval '100 days',$1)",[id]);
  await db.exec("set role service_role");
  assert.equal((await db.query("select public.prune_site_analytics_v2_90d() as n")).rows[0].n,1);
  await db.exec("reset role");
  assert.equal((await db.query("select count(*)::int n from public.site_analytics_events where path='/historico'")).rows[0].n,1);
  assert.equal((await db.query("select count(*)::int n from public.site_analytics_events where visit_id is not null")).rows[0].n,11);
  console.log("PGlite: rollout twice, service-only ACL, known CTA, country/UTM/CTA aggregation, small-group suppression, 90d bounded cleanup preserves legacy retained history.");
} finally { await db.close(); }

