import fs from 'node:fs';
import assert from 'node:assert/strict';
const {PGlite}=await import(process.env.PGLITE_MODULE??'@electric-sql/pglite');const db=new PGlite();
const sql=f=>fs.readFileSync(new URL('../supabase/migrations/'+f,import.meta.url),'utf8');
try{
 await db.exec("create role anon; create role authenticated; create role service_role; create function public.is_publisher_admin() returns boolean language sql as $$select false$$");
 for(const f of ['20260318120000_vi_analytics.sql','20260319120000_vi_analytics_regions.sql','20261222091500_vi_visits_preparation.sql','20261222092000_vi_measurement_consent_rollout.sql','20261226222400_vi_article_engagement_summary.sql','20261226222400_vi_article_engagement_summary.sql'])await db.exec(sql(f));
 assert.deepEqual((await db.query("select has_function_privilege('anon','public.analytics_article_engagement_v1(timestamptz,timestamptz)','EXECUTE') a, has_function_privilege('authenticated','public.analytics_article_engagement_v1(timestamptz,timestamptz)','EXECUTE') u, has_function_privilege('service_role','public.analytics_article_engagement_v1(timestamptz,timestamptz)','EXECUTE') s")).rows,[{a:false,u:false,s:true}]);
 await db.exec("insert into public.site_analytics_events(kind,path) values('page_view','/artigos')");
 await db.exec('set role service_role');
 for(let i=1;i<=5;i++){
  const id='00000000-0000-4000-8000-'+String(i).padStart(12,'0');
  await db.query("select public.record_site_analytics_visit_v2($1,'/artigos',null,'unknown',null,null,null,'ja')",[id]);
  await db.query("select public.record_site_analytics_action_v2($1,'/artigos','canal_lobo_banner_click')",[id]);
  if(i<=4)await db.query("select public.record_site_analytics_action_v2($1,'/artigos','canal_formiga_banner_click')",[id]);
  await db.query("select public.record_site_analytics_action_v2($1,'/sinais','canal_lobo_banner_click')",[id]);
 }
 const [{article_path_views,formiga_cta_clicks,lobo_cta_clicks}]=(await db.query("select * from public.analytics_article_engagement_v1(now()-interval '7 days',now()+interval '1 minute')")).rows;
 assert.equal(Number(article_path_views),5);assert.equal(formiga_cta_clicks,null);assert.equal(Number(lobo_cta_clicks),5);
 const empty=(await db.query("select * from public.analytics_article_engagement_v1(now()-interval '91 days',now())")).rows[0];assert.equal(empty.article_path_views,null);assert.equal(empty.lobo_cta_clicks,null);
 console.log('PASS article engagement: no individual data, five-visit suppression, legacy and other paths excluded, service ACL, bounded period.');
}finally{await db.close();}
