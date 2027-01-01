/**
 * Local only: real Next server/server actions and PostgreSQL/RLS, simulated
 * Auth + HTTP RPC gateway. Never point to managed services or real users.
 * Run from repo root with a freshly initialized disposable ops_fixture DB.
 */
import {Client, Pool} from 'pg';
import {chromium} from 'playwright';
import {readFileSync,existsSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {randomUUID,createHmac,randomBytes,timingSafeEqual} from 'node:crypto';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import test from 'node:test';

const db = new URL(process.env.VI_OPS_TEST_DATABASE_URL ?? 'postgresql://agent@127.0.0.1:55495/ops_fixture');
assert.ok(['127.0.0.1','localhost'].includes(db.hostname) && db.pathname==='/ops_fixture');
assert.ok(!['.env','.env.local','.env.development','.env.development.local'].some(existsSync),'Never load local environment secrets');
const sql=(file)=>readFileSync(file,'utf8').split('\n').map(line=>line.startsWith('\\ir ')?sql(resolve(dirname(file),line.slice(4))):line.startsWith('\\')?'':line).join('\n');
const ids=Array.from({length:6},(_,i)=>'00000000-0000-0000-0000-00000000000'+(i+1));
const names=['Direction QA','Staff QA','Muse QA','Articles QA','Harpia QA','Affiliate QA'];
const users=ids.map((id,i)=>({id,email:'fixture'+(i+1)+'@example.test',aud:'authenticated',role:'authenticated',app_metadata:{provider:'email',providers:['email']},user_metadata:{},email_confirmed_at:'2026-01-01T00:00:00Z',created_at:'2026-01-01T00:00:00Z',updated_at:'2026-01-01T00:00:00Z'}));
const secret=randomBytes(32);
const encode=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
const sign=x=>createHmac('sha256',secret).update(x).digest();
function token(i){const now=Math.floor(Date.now()/1000);const data=encode({alg:'HS256',typ:'JWT'})+'.'+encode({sub:ids[i],role:'authenticated',aud:'authenticated',iat:now,exp:now+3600});return data+'.'+sign(data).toString('base64url');}
function subject(t){try{const [h,p,s,...rest]=t.split('.');if(rest.length||!s)return null;const signature=Buffer.from(s,'base64url');const expected=sign(h+'.'+p);if(signature.length!==expected.length||!timingSafeEqual(signature,expected))return null;const claim=JSON.parse(Buffer.from(p,'base64url'));return ids.includes(claim.sub)&&claim.exp>Date.now()/1000&&claim.role==='authenticated'?claim.sub:null;}catch{return null;}}
const signatures={
 vi_ops_snapshot:[['p_module','text'],['p_locale','text'],['p_status','text'],['p_search','text'],['p_page','integer'],['p_from','timestamptz'],['p_to','timestamptz'],['p_owner','uuid'],['p_network','text'],['p_format','text'],['p_dest_status','text']],
 vi_editorial_workspace:[['p_page','integer']],vi_video_checklist:[['p_page','integer']],
 vi_ops_command:[['p_action','text'],['p_target','text'],['p_expected','bigint'],['p_payload','jsonb'],['p_operation','uuid']],
 vi_ops_import_work:[['p_records','jsonb'],['p_preview','boolean'],['p_digest','text'],['p_operation','uuid']]
};
signatures.vi_ops_snapshot_v2=[...signatures.vi_ops_snapshot,['p_view','text']];
signatures.vi_ops_snapshot_v3=[...signatures.vi_ops_snapshot_v2,['p_focus','text'],['p_work_key','text']];
const root=new Client({connectionString:db.href});
const pool=new Pool({connectionString:db.href,max:8});
const events=[];
const json=(res,status,value)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(value));};
const api=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://127.0.0.1');const id=subject((req.headers.authorization??'').replace(/^Bearer /i,''));
 if(path.pathname==='/auth/v1/user'&&req.method==='GET')return id?json(res,200,users.find(u=>u.id===id)):json(res,401,{code:'bad_jwt',msg:'Invalid fixture identity'});
 if(path.pathname==='/auth/v1/token')return json(res,400,{code:'invalid_grant',msg:'No fixture refresh'});
 const client=await pool.connect();
 try{
  await client.query('begin');await client.query('set local role '+(id?'authenticated':'anon'));await client.query("select set_config('request.jwt.claim.sub',$1,true)",[id??'']);
  if(path.pathname==='/rest/v1/profiles'&&req.method==='GET'){
   const wanted=path.searchParams.get('id')?.replace(/^eq\./,'');
   const result=await client.query('select id,email,full_name,role,avatar_url from public.profiles where id=$1',[wanted??null]);
   await client.query('commit');return json(res,200,result.rows);
  }
  const name=path.pathname.replace('/rest/v1/rpc/','');const sig=signatures[name];
  if(req.method!=='POST'||!path.pathname.startsWith('/rest/v1/rpc/')||!sig){await client.query('rollback');return json(res,404,{code:'PGRST202',message:'Fixture endpoint not allowed'});}
  let body='';for await(const chunk of req){body+=chunk;if(body.length>750000)throw Error('fixture payload too large');}
  const p=JSON.parse(body||'{}');
  assert.deepEqual(Object.keys(p).sort(),sig.map(x=>x[0]).sort());
  const vals=sig.map(([key,type])=>type==='jsonb'?JSON.stringify(p[key]):p[key]);
  const result=await client.query('select public.'+name+'('+sig.map(([,t],i)=>'$'+(i+1)+'::'+t).join(',')+') result',vals);
  await client.query('commit');events.push({name,id,status:200});return json(res,200,result.rows[0].result);
 }catch(e){await client.query('rollback').catch(()=>{});events.push({name:path.pathname,id,status:e.code??'error'});return json(res,e.code==='42501'?403:400,{code:e.code??'fixture',message:e.message,details:null,hint:null});}finally{client.release();}
});
const assume=async(id)=>{await root.query('reset role');await root.query('set role authenticated');await root.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);};
const cmd=async(a,k,p,v=null)=>(await root.query('select public.vi_ops_command($1,$2,$3,$4,$5) result',[a,k,v,p,randomUUID()])).rows[0].result;
const work=(k,owner,module='distribution',priv=false)=>({work_key:k,module,title:'QA '+k,objective:'Synthetic QA only',owner_id:ids[owner],locale:'pt',priority:2,phase:'QA',criterion:'Fixture evidence',next_action:'Check fixture',origin_ref:'fixture:'+k,private:priv});
const base='http://127.0.0.1:3119';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const waitFor=async(f,label)=>{const until=Date.now()+20000;while(Date.now()<until){if(await f())return;await sleep(200);}throw Error('Timeout '+label);};
const evidence=process.env.VI_OPS_EVIDENCE_DIR??'../evidence';
test('Local browser + Next server actions + PostgreSQL: independent identities, gates and persistence', {timeout:240000},async()=>{
 let next,browser;
 try{
  await root.connect();
  const existing=await root.query("select to_regclass('public.profiles') is null empty");assert.equal(existing.rows[0].empty,true,'DB must be fresh');
  await root.query(sql(resolve('tests/video-inventory.pg.sql')));
  await root.query(sql(resolve('supabase/review/20261230_operational_center.sql')));
  await root.query("alter table public.profiles add column email text,add column full_name text,add column avatar_url text;update public.profiles p set email=u.email,full_name='Synthetic QA' from auth.users u where p.id=u.id;alter table public.profiles enable row level security;grant select on public.profiles to authenticated;create policy fixture_self on public.profiles for select to authenticated using(id=auth.uid())");
  await root.query('update vi_ops.gate set writes_enabled=true;update public.vi_distribution_gate set import_enabled=true;update public.vi_editorial_gate set enabled=true');
  await assume(ids[0]);
  for(const i of [2,4])await root.query('select public.vi_editorial_configure($1,$2,true,$3,$4)',[ids[i],names[i],JSON.stringify([{network:'facebook',account_key:'fb-pt',locale:'pt',operation:'receipt'}]),randomUUID()]);
  for(const [i,module] of [[2,'distribution'],[4,'distribution'],[3,'articles']])await cmd('grant',ids[i],{module,enabled:true});
  for(const [k,i,m,p] of [['muse-job',2],['harpia-job',4],['articles-job',3,'articles'],['private-job',0,'reports',true]])await cmd('create_work',k,work(k,i,m,p));
  const now=Date.now(),dest='["facebook", "fb-pt", "pt", "edition-b", 1]';
  await cmd('route',dest,{owner_id:ids[2],tz:'America/Sao_Paulo',slot_start:new Date(now-60000).toISOString(),slot_end:new Date(now+3600000).toISOString(),next_action:'Fixture only',revision_sha:'a'.repeat(64)});
  await root.query('reset role');
  await new Promise(r=>api.listen(0,'127.0.0.1',r));
  next=spawn(process.execPath,['node_modules/next/dist/bin/next','dev','--hostname','127.0.0.1','--port','3119'],{env:{PATH:process.env.PATH,HOME:process.env.HOME,NODE_ENV:'development',NEXT_TELEMETRY_DISABLED:'1',NEXT_PUBLIC_SUPABASE_URL:'http://127.0.0.1:'+api.address().port,NEXT_PUBLIC_SUPABASE_ANON_KEY:'fixture-only',VI_OPS_WRITE_ENABLED:'1',VI_EDITORIAL_ACCESS_ENABLED:'1'},stdio:['ignore','pipe','pipe']});
  next.stdout.on('data',c=>process.stdout.write(c));next.stderr.on('data',c=>process.stderr.write(c));
  await waitFor(async()=>{try{return (await fetch(base+'/api/operations/n8n',{method:'POST'})).status===503;}catch{return false;}},'Next server');
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
  const make=async(i,forged=false,viewport={width:1280,height:900})=>{
   const ctx=await browser.newContext({viewport});await ctx.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
   if(i!==null){const t=token(i);const session={access_token:forged?t.slice(0,t.lastIndexOf('.')+1)+'invalid':t,refresh_token:'fixture-only',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,token_type:'bearer',user:users[i]};await ctx.addCookies([{name:'sb-127-auth-token',value:'base64-'+encode(session),url:base}]);}
   const page=await ctx.newPage();page.setDefaultTimeout(20000);page.on('pageerror',e=>console.log('Browser exception:',e.message));page.on('console',m=>{if(m.type()==='error')console.log('Browser console:',m.text().slice(0,240));});return {ctx,page};
  };
  const go=async(p,path)=>{await p.goto(base+path,{waitUntil:'networkidle',timeout:60000});};
  const section=p=>p.getByRole('region',{name:'Central operacional'});
  let {ctx,page}=await make(null);await go(page,'/admin/operacoes');await page.waitForURL('**/admin/login**');await ctx.close();console.log('PASS anonymous restricted route');
  ({ctx,page}=await make(0,true));await go(page,'/admin/operacoes');await page.waitForURL('**/admin/login**');await ctx.close();console.log('PASS invalid signature rejected by fixture auth');
  ({ctx,page}=await make(0));await go(page,'/admin/operacoes');await section(page).getByText('QA private-job',{exact:true}).waitFor();await section(page).getByText('QA muse-job',{exact:true}).waitFor();console.log('PASS direction reads synthetic snapshot');
  const row=section(page).locator('details').filter({has:page.locator('summary').getByText('QA muse-job',{exact:true})}).first();
  await row.locator('summary').first().click();await sleep(1000);await row.getByRole('button',{name:'Atualizar trabalho'}).click();await row.locator('select[name=status]').selectOption('active');await row.locator('input[name=next_action]').fill('QA browser persistence');
  await row.getByRole('button',{name:'Salvar',exact:true}).click();await waitFor(async()=>(await root.query("select status,next_action from vi_ops.work where work_key='muse-job'")).rows[0].next_action==='QA browser persistence','work mutation');console.log('PASS authenticated browser server action persisted');
  await page.reload();await section(page).getByText('QA muse-job',{exact:true}).waitFor();
  await section(page).getByText('Importar trabalhos por chave (prévia obrigatória)',{exact:true}).click();await section(page).locator('textarea').fill(JSON.stringify([work('browser-import',2)]));await section(page).getByRole('button',{name:'Validar prévia'}).click();await section(page).getByText('Prévia isolada. Nenhuma alteração gravada.').waitFor();assert.equal((await root.query("select count(*)::int n from vi_ops.work where work_key='browser-import'")).rows[0].n,0);
  await section(page).getByRole('button',{name:'Confirmar lote'}).click();await waitFor(async()=>(await root.query("select count(*)::int n from vi_ops.work where work_key='browser-import'")).rows[0].n===1,'import real');console.log('PASS preview has zero writes; confirmed import once');
  await section(page).getByRole('button',{name:'Calendário',exact:true}).click();await section(page).getByText('Calendário global por agente').waitFor();await section(page).getByLabel('Fuso de exibição').selectOption('UTC');console.log('PASS IANA calendar interaction');
  await section(page).getByRole('button',{name:'Distribuição',exact:true}).click();await section(page).getByText('Matriz por edição e idioma').waitFor();
  const openDestination=async(p)=>{
   const targetText='Chave: '+dest;
   const outer=section(p).locator('section > details').filter({hasText:targetText}).first();
   await outer.locator(':scope > summary').click();
   const inner=outer.locator('details').filter({has:p.getByText(targetText,{exact:true})}).first();
   await inner.locator(':scope > summary').click();
   return inner;
  };
  let dd=await openDestination(page);
  const quota=dd.locator('details').filter({has:page.getByText('Cota da conta',{exact:true})}).first();
  await quota.locator('summary').first().click();await quota.locator('input[name=day]').fill(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()));await quota.locator('input[name=capacity]').fill('1');
  await quota.getByRole('button',{name:'Registrar cota'}).click();await waitFor(async()=>(await root.query('select count(*)::int n from vi_ops.quota')).rows[0].n===1,'quota');
  await dd.locator('form').filter({has:page.getByRole('button',{name:'Aprovar revisão do destino'})}).locator('input[name=reason]').fill('Synthetic account QA');
  await dd.getByRole('button',{name:'Aprovar revisão do destino'}).click();
  await waitFor(async()=>(await root.query('select version from vi_ops.route where destination_key=$1',[dest])).rows[0].version==='2','route approval');
  await page.reload();await section(page).getByRole('button',{name:'Distribuição',exact:true}).click();dd=await openDestination(page);
  const transfer=dd.locator('form').filter({has:page.getByRole('button',{name:'Solicitar transferência'})});
  await transfer.locator('select[name=to]').selectOption(ids[4]);await transfer.locator('input[name=reason]').fill('Fixture transfer to Harpia');await transfer.getByRole('button',{name:'Solicitar transferência'}).click();
  await waitFor(async()=>(await root.query('select transfer_to from vi_ops.route where destination_key=$1',[dest])).rows[0].transfer_to===ids[4],'transfer');
  await page.screenshot({path:evidence+'/ops-e2e-direction.png',fullPage:true});await ctx.close();console.log('PASS quota, approval and transfer requested from browser');
  ({ctx,page}=await make(4));await go(page,'/admin/editorial');await section(page).getByRole('button',{name:'Distribuição',exact:true}).click();dd=await openDestination(page);
  await dd.getByRole('button',{name:'Aceitar transferência'}).click();await waitFor(async()=>(await root.query('select owner_id from vi_ops.route where destination_key=$1',[dest])).rows[0].owner_id===ids[4],'transfer acceptance');
  await page.reload();await section(page).getByRole('button',{name:'Distribuição',exact:true}).click();dd=await openDestination(page);await dd.getByRole('button',{name:'Reservar janela sem publicar'}).click();await waitFor(async()=>(await root.query('select count(*)::int n from vi_ops.claim')).rows[0].n===1,'reserve');
  await ctx.close();console.log('PASS Harpia accepted and reserved exactly once; no outbound publication');

  for(const [i,own,forbidden] of [[2,'muse-job',['harpia-job','articles-job','private-job']],[3,'articles-job',['muse-job','harpia-job','private-job']],[4,'harpia-job',['muse-job','articles-job','private-job']]]){
   ({ctx,page}=await make(i,false,{width:390,height:844}));await go(page,'/admin/editorial');await section(page).getByText('QA '+own,{exact:true}).waitFor();const html=await page.content();for(const k of forbidden)assert.ok(!html.includes('QA '+k),'Forbidden work leaked: '+k);
   assert.equal(await section(page).getByRole('button',{name:'Acessos',exact:true}).count(),0);await section(page).getByRole('button',{name:'Distribuição',exact:true}).click();
   if(i===3)await section(page).getByText('Nenhum destino nesta página do recorte.').waitFor();
   const widths=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth}));assert.ok(widths.document<=widths.viewport+1,JSON.stringify(widths));
   if(i===2)await page.screenshot({path:evidence+'/ops-e2e-mobile.png',fullPage:true});
   await go(page,'/admin/operacoes');assert.ok(await section(page).count()===0||!(await page.content()).includes('QA private-job'));await ctx.close();console.log('PASS '+names[i]+' scope, mobile width and direct Admin restriction');
  }
  ({ctx,page}=await make(5));await go(page,'/admin/editorial');await page.getByText('Acesso editorial não aprovado ou indisponível.').waitFor();await ctx.close();console.log('PASS affiliate denied');
  ({ctx,page}=await make(1));await go(page,'/admin/operacoes');assert.equal(await section(page).count(),0);await ctx.close();console.log('PASS unrelated staff denied');
  await root.query(sql(resolve('supabase/review/20261230_operational_center_rollback.sql')));
  ({ctx,page}=await make(0));await go(page,'/admin/operacoes');await section(page).getByText(/Somente leitura/).waitFor();assert.equal(await section(page).getByText('Novo trabalho / subtarefa').count(),0);await section(page).getByText('QA browser-import',{exact:true}).waitFor();await ctx.close();console.log('PASS rollback removes write controls and preserves imported work');
  // Install the exact incremental revisions only after the legacy gate is closed.
  await root.query(sql(resolve('supabase/review/20261231_operational_center_v2.sql')));
  await root.query(sql(resolve('supabase/review/20270101_ops_snapshot_v3.sql')));
  ({ctx,page}=await make(0));await go(page,'/admin/operacoes');
  await section(page).getByText('Foco operacional',{exact:true}).waitFor();
  await section(page).getByText(/3 identidades, 3 vínculos de módulo/).waitFor();
  await section(page).getByText(/Somente leitura/).waitFor();
  await go(page,'/admin/operacoes?opsTab=work&workKey=browser-import');
  await section(page).getByText('QA browser-import',{exact:true}).waitFor();
  assert.equal(await section(page).getByText('QA private-job',{exact:true}).count(),0);
  await go(page,'/admin/operacoes?opsTab=distribution');
  await section(page).getByText('Prontidão das próximas 48h no recorte completo').waitFor();
  await ctx.close();
  ({ctx,page}=await make(2));await go(page,'/admin/editorial?opsTab=work&workKey=private-job');
  await section(page).getByText('Foco operacional',{exact:true}).waitFor();
  assert.ok(!(await page.content()).includes('QA private-job'));
  assert.equal(await section(page).getByText('Acessos individuais:',{exact:true}).count(),0);
  await ctx.close();
  assert.ok(events.some(e=>e.name==='vi_ops_snapshot_v3'&&e.id===ids[0]));
  assert.ok(events.some(e=>e.name==='vi_ops_snapshot_v3'&&e.id===ids[2]));
  await root.query(sql(resolve('supabase/review/20270101_ops_snapshot_v3_rollback.sql')));
  ({ctx,page}=await make(0));await go(page,'/admin/operacoes?opsTab=work&workKey=browser-import');
  await section(page).getByText(/O filtro de foco necessita da revisão mais recente do banco/).waitFor();
  await section(page).getByText('QA browser-import',{exact:true}).waitFor();await ctx.close();
  assert.ok(events.some(e=>e.name==='vi_ops_snapshot_v2'&&e.id===ids[0]));
  console.log('PASS v3 actual browser RPC, exact focus, agent isolation, read-only and v2 fallback after rollback');
  assert.equal((await fetch(base+'/api/operations/n8n',{method:'POST'})).status,503);console.log('PASS n8n disabled HTTP 503');
  assert.ok(events.some(e=>e.name==='vi_ops_command'&&e.id===ids[0]));assert.ok(events.some(e=>e.name==='vi_ops_import_work'&&e.id===ids[0]));console.log('PASS actual RPC requests through Next to disposable native database');
 }finally{if(browser)await browser.close();if(next){next.kill('SIGTERM');await sleep(1200);}await new Promise(r=>api.close(()=>r()));await pool.end();await root.end();}
});
