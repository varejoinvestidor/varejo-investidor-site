// Actual local Supabase Auth, PostgREST and Storage; no hosted endpoint allowed.
// Run only inside a disposable GitHub Actions runner.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {Client} from 'pg';
import {createClient} from '@supabase/supabase-js';
import {buildStagingBootstrap} from '../scripts/prepare-operations-staging.mjs';
import {buildOperationsUpgrade} from '../scripts/prepare-operations-upgrade.mjs';

assert.equal(process.env.GITHUB_ACTIONS,'true','disposable CI runner required');
const status=JSON.parse(readFileSync(process.env.VI_OPS_LOCAL_STATUS,'utf8'));
const api=new URL(status.API_URL), db=new URL(status.DB_URL);
assert.ok(['localhost','127.0.0.1'].includes(api.hostname)&&api.port==='54321'&&api.protocol==='http:','local API only');
assert.ok(['localhost','127.0.0.1'].includes(db.hostname)&&db.port==='54322'&&db.pathname==='/postgres','local DB only');
const anonKey=status.ANON_KEY||status.PUBLISHABLE_KEY;
const serviceKey=status.SERVICE_ROLE_KEY||status.SECRET_KEY;
assert.ok(anonKey&&serviceKey,'local status must supply both fixture keys');
const options={auth:{autoRefreshToken:false,persistSession:false,detectSessionInUrl:false}};
const client=(key=anonKey)=>createClient(api.origin,key,options);
const service=client(serviceKey), anon=client();
const pg=new Client({connectionString:db.href});
const ok=(r,label)=>{assert.ok(!r.error,label+' failed: '+(r.error?.code||r.error?.status||'unknown'));return r.data;};
const denied=(r,label)=>assert.ok(r.error,label+' must be denied');
const q=(sql,params=[])=>pg.query(sql,params);
const command=(c,action,target,payload)=>c.rpc('vi_ops_command',{p_action:action,p_target:target,p_expected:null,p_payload:payload,p_operation:randomUUID()});
const pass=(label)=>console.log('PASS '+label);
let connected=false;
try {
 await pg.connect();connected=true;
 const {sql}=buildStagingBootstrap({projectRef:'localdisposableqa000'});
 try {
  if(process.env.VI_OPS_UPGRADE_FIXTURE==='1'){
   const boundary='-- Source: supabase/review/20261228_video_production_guard.sql';
   assert.equal(sql.split(boundary).length,2);
   const finalPolicy='create policy "Staff read publisher media"\non storage.objects for select\nto authenticated\nusing (bucket_id = \'publisher-media\' and (select public.is_publisher_staff()));';
   const legacyPolicy='create policy "Public read publisher media"\non storage.objects for select\nto anon, authenticated\nusing (bucket_id = \'publisher-media\');';
   let baseline=sql.split(boundary)[0];
   assert.equal(baseline.split(finalPolicy).length,2);
   baseline=baseline.replace(finalPolicy,legacyPolicy);
   const grants=sql.split('-- Modern hosted projects')[1].split('-- All app data remains synthetic.')[0];
   await q(baseline+'\n-- Modern hosted projects'+grants+'\ncommit;');
   await q("insert into public.articles(title,slug,language,status,published_at) values('Existing fixture','qa-existing','pt','published',now())");
   const before=await q("select id,slug,published_at from public.articles where slug='qa-existing'");
   assert.equal(before.rowCount,1);
   const upgrade=buildOperationsUpgrade();
   await q(upgrade.sql);
   assert.deepEqual((await q("select id,slug,published_at from public.articles where slug='qa-existing'")).rows,before.rows);
   assert.equal((await q("select to_regnamespace('vi_ops_stage') is null as ok")).rows[0].ok,true);
   await assert.rejects(q(upgrade.sql),/upgrade_refuses_existing_center/); await q('rollback');
   pass('incremental upgrade preserves existing article and refuses replay');
   await q("delete from public.articles where slug='qa-existing'");
  }else await q(sql);
 } catch (error) {
  await q("rollback");
  const catalog=await q("select n.nspname as schema,c.relname as object,c.relkind from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','p','v','m','S','f') and not exists(select 1 from pg_depend d where d.classid='pg_class'::regclass and d.objid=c.oid and d.deptype='e') union all select n.nspname,p.proname,'f' from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and not exists(select 1 from pg_depend d where d.classid='pg_proc'::regclass and d.objid=p.oid and d.deptype='e')");
  const counts=await q("select (select count(*) from auth.users) as auth_users,(select count(*) from storage.buckets) as buckets,(select count(*) from storage.objects) as objects");
  console.error("Fixture-only bootstrap failure:",error.code,error.message,error.where||"");
  console.error("Fixture-only catalog:",JSON.stringify(catalog.rows),JSON.stringify(counts.rows));
  throw error;
 }
 pass('atomic guarded bootstrap on actual Supabase platform schemas');
 // Wait for PostgREST schema cache (no dependence on a production endpoint).
 let ready=false;
 for(let i=0;i<20;i++){
  const result=await anon.from('articles').select('slug').limit(1);
  if(!result.error){ready=true;break;}
  await new Promise(r=>setTimeout(r,1000));
 }
 assert.ok(ready,'local REST schema must be visible');
 const pw=randomUUID()+randomUUID();
 async function identity(name){
  const email=name+'-'+randomUUID()+'@example.com';
  const u=ok(await service.auth.admin.createUser({email,password:pw,email_confirm:true,user_metadata:{role:'admin'}}),'Auth create fixture');
  const c=client();
  const data=ok(await c.auth.signInWithPassword({email,password:pw}),'Auth sign in');
  assert.equal(data.user.id,u.user.id);
  assert.equal(ok(await c.auth.getUser(),'Auth getUser').user.id,u.user.id);
  return {c,id:u.user.id,email};
 }
 const admin=await identity('admin'), editor=await identity('editor'), muse=await identity('muse'), harpia=await identity('harpia'), outsider=await identity('outsider');
 assert.equal(Number((await q('select count(*) n from public.profiles')).rows[0].n),0,'editable metadata cannot provision staff');
 await q("insert into public.profiles(id,email,role) values($1,$2,'admin'),($3,$4,'editor')",[admin.id,admin.email,editor.id,editor.email]);
 pass('real Auth sessions and editable metadata cannot grant staff');
 denied(await command(admin.c,'grant',muse.id,{module:'distribution',enabled:true}),'gate OFF command');
 denied(await anon.rpc('vi_ops_snapshot'),'anonymous snapshot');
 denied(await outsider.c.rpc('vi_ops_snapshot'),'unscoped authenticated snapshot');
 denied(await editor.c.from('profiles').update({role:'admin'}).eq('id',editor.id).select(),'editor role escalation');
 await q("insert into public.articles(title,slug,language,status,published_at) values('QA private draft','qa-private','pt','draft',null),('QA public article','qa-public','pt','published',now())");
 const articles=ok(await outsider.c.from('articles').select('slug'),'article REST');
 assert.deepEqual(articles.map(x=>x.slug),['qa-public']);
 pass('REST draft isolation, anonymous/unscoped access and privilege escalation denied');
 await q('update public.vi_editorial_gate set enabled=true;update public.vi_distribution_gate set import_enabled=true;update vi_ops.gate set writes_enabled=true');
 for(const [person,mod] of [[muse,'distribution'],[harpia,'production']]){
  // Admin session issues real signed JWTs to PostgREST, rather than setting claims locally.
  const scope={network:'facebook',account_key:'fixture-fb',locale:'pt',operation:'receipt'};
  ok(await admin.c.rpc('vi_editorial_configure',{p_user:person.id,p_label:'Fixture agent',p_enabled:true,p_scopes:[scope],p_operation_key:randomUUID()}),'configure fixture editorial scope');
  ok(await command(admin.c,'grant',person.id,{module:mod,enabled:true}),'grant fixture scope');
  ok(await command(admin.c,'create_work','fixture-'+mod,{title:'Fixture '+mod,module:mod,owner_id:person.id,locale:'pt',objective:'QA',phase:'QA',criterion:'QA',next_action:'Check fixture',origin_ref:'fixture:'+mod,private:false}),'create fixture work');
 }
 ok(await command(admin.c,'create_work','fixture-private',{title:'Private fixture',module:'reports',owner_id:admin.id,locale:'pt',objective:'QA',phase:'QA',criterion:'QA',next_action:'Check fixture',origin_ref:'fixture:private',private:true}),'create private fixture');
 for(const [person,mod] of [[muse,'distribution'],[harpia,'production']]){
  const snapshot=ok(await person.c.rpc('vi_ops_snapshot'),'scoped snapshot');
  assert.deepEqual(snapshot.work.map(w=>w.work_key),['fixture-'+mod]);
  denied(await command(person.c,'grant',person.id,{module:'governance',enabled:true}),'self-privilege escalation');
 }
 pass('actual signed JWT scope separation and private work isolation');
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aR3sAAAAASUVORK5CYII=','base64');
 const publicName='fixture-cover.png', privateName='fixture-only.pdf';
 ok(await service.storage.from('publisher-media').upload(publicName,png,{contentType:'image/png'}),'public fixture upload');
 ok(await service.storage.from('partners-private').upload(privateName,Buffer.from('%PDF-1.4\n% synthetic fixture\n'),{contentType:'application/pdf'}),'private fixture upload');
 const publicResponse=await fetch(api.origin+'/storage/v1/object/public/publisher-media/'+publicName);
 assert.ok(publicResponse.ok,'public cover accessible');
 assert.deepEqual(Buffer.from(await publicResponse.arrayBuffer()),png);
 for(const c of [anon,muse.c,harpia.c,outsider.c]){
  const publicList=await c.storage.from('publisher-media').list();
  assert.ok(publicList.error||!publicList.data.some(o=>o.name===publicName),'public object metadata listing denied');
  const l=await c.storage.from('partners-private').list();
  assert.ok(l.error||!l.data.some(o=>o.name===privateName),'private listing denied');
  denied(await c.storage.from('partners-private').download(privateName),'private object download');
  denied(await c.storage.from('publisher-media').upload('denied-'+randomUUID()+'.png',png,{contentType:'image/png'}),'unauthorized publisher upload');
 }
 assert.ok(ok(await admin.c.storage.from('publisher-media').list(),'staff publisher list').some(o=>o.name===publicName));
 assert.equal((await fetch(api.origin+'/storage/v1/object/public/partners-private/'+privateName)).ok,false,'private object not public');
 pass('actual Storage upload/download, public cover accessibility and private isolation');
 const refresh=ok(await outsider.c.auth.refreshSession(),'actual refresh').session;
 assert.ok(refresh?.refresh_token);
 ok(await outsider.c.auth.signOut({scope:'global'}),'actual signout');
 denied(await client().auth.refreshSession({refresh_token:refresh.refresh_token}),'revoked refresh');
 pass('actual refresh and signout revocation');
 await q('update vi_ops.gate set writes_enabled=false;update public.vi_editorial_gate set enabled=false;update public.vi_distribution_gate set import_enabled=false');
 denied(await command(admin.c,'grant',muse.id,{module:'distribution',enabled:true}),'closed gate command');
 pass('all gates returned to OFF, no external publication');
 } finally {
 if(connected){
  try{
   await q("rollback");
   for(const [table,sql] of [['vi_ops.gate','update vi_ops.gate set writes_enabled=false'],['public.vi_editorial_gate','update public.vi_editorial_gate set enabled=false'],['public.vi_distribution_gate','update public.vi_distribution_gate set import_enabled=false']]){
    if((await q("select to_regclass($1) is not null as present",[table])).rows[0].present)await q(sql);
   }
  }finally{await pg.end();}
 }
}
