import http from 'node:http';
import {spawn} from 'node:child_process';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const locales=['pt','en','es','fr','de','it','ar','fa','hi','ur','bn','tr','ru','id','vi','th','tl','zh','ja','ko','pl','he','uk','ms'];
const port=3167, appPort=3168;
const group='00000000-0000-4000-8000-000000000999';
const author='00000000-0000-4000-8000-000000000998';
const category='00000000-0000-4000-8000-000000000997';
const rows=locales.map((language,i)=>({id:`00000000-0000-4000-8000-${String(i+1).padStart(12,'0')}`,translation_group_id:group,slug:`qa-seo-${language}`,language,title:`QA SEO ${language}`,subtitle:'QA only',excerpt:'Fixture read only',cover_image:null,author_id:author,category_id:category,published_at:'2025-12-01T10:00:00Z',updated_at:'2025-12-01T10:00:00Z',status:'published',featured:false,seo_title:`QA SEO ${language}`,seo_description:'Fixture read only',content:{type:'doc',content:[{type:'paragraph',content:[{type:'text',text:`Fixture verified article body ${language}`}]}]},sources:[],references_text:null,banners:[],youtube_horizontal:null,youtube_vertical:null,video_primary:null}));
const fixture=http.createServer((req,res)=>{
 const u=new URL(req.url,`http://127.0.0.1:${port}`);const q=u.searchParams;
 res.setHeader('content-type','application/json');
 function respond(data,code=200){res.statusCode=code;res.end(JSON.stringify(data));}
 const table=u.pathname.split('/').at(-1);
 if(req.method!=='GET'&&req.method!=='HEAD')return respond({error:'fixture rejects writes'},405);
 if(table==='categories'||table==='profiles')return respond({message:'Optional taxonomy unavailable'},503);
 if(table!=='articles')return respond([]);
 const slug=q.get('slug')?.replace(/^eq\./,'');
 if(slug==='qa-seo-origin-timeout')return respond({message:'Origin unavailable'},503);
 if(q.has('translation_group_id'))return respond(rows);
 if(q.has('category_id')&&q.has('limit')) return respond({message:'Optional related unavailable'},503);
 let out=rows;
 if(q.has('language')&&q.get('language').startsWith('eq.'))out=out.filter(r=>r.language===q.get('language').slice(3));
 if(slug)out=out.filter(r=>r.slug===slug);
 // Emulate the real PostgREST offset/limit and exact count responses.
 const total=out.length;
 const offset=Math.max(0,Number(q.get('offset')??0));
 const limit=q.has('limit')?Math.max(0,Number(q.get('limit'))):total;
 out=out.slice(offset,offset+limit);
 if(req.headers.prefer?.includes('count=exact'))res.setHeader('content-range',out.length?`${offset}-${offset+out.length-1}/${total}`:`*/${total}`);
 return respond(out);
});
await new Promise((resolve,reject)=>{fixture.once('error',reject);fixture.listen(port,'127.0.0.1',resolve)});
const env={...process.env,NODE_PATH:resolve('node_modules'),NEXT_PUBLIC_SUPABASE_URL:`http://127.0.0.1:${port}`,NEXT_PUBLIC_SUPABASE_ANON_KEY:'fixture-local-only-test',SUPABASE_ANON_KEY:'fixture-local-only-test',SUPABASE_SERVICE_ROLE_KEY:'',VI_GSC_CLIENT_ID:'',VI_GSC_CLIENT_SECRET:'',VI_GSC_REFRESH_TOKEN:'',NEXT_TELEMETRY_DISABLED:'1'};
const app=spawn(process.execPath,['node_modules/next/dist/bin/next','dev','--hostname','127.0.0.1','--port',String(appPort)],{env,stdio:['ignore','pipe','pipe']});
let logs='';for(const stream of [app.stdout,app.stderr])stream.on('data',b=>{logs=(logs+b.toString()).slice(-25000)});
const base=`http://127.0.0.1:${appPort}`;const ua={'user-agent':'Googlebot'};
try{
 for(let i=0;i<120;i++){try{const check=await fetch(base+'/robots.txt',{signal:AbortSignal.timeout(2000)});if(check.status!==200)throw Error('robots not ready');break;}catch{await new Promise(r=>setTimeout(r,500));if(i===119)throw Error('fixture server did not start')}}
 // Sequential first warmup compiles the three route modules, then bounded parallel across locales.
 const path=lang=>`${lang==='pt'?'':`/${lang==='tl'?'fil':lang}`}/artigos/qa-seo-${lang}`;
 async function check(lang){const r=await fetch(base+path(lang),{headers:ua,signal:AbortSignal.timeout(90000),redirect:'manual'});const html=await r.text();
  assert.equal(r.status,200,`${lang}: status`);assert.ok(html.includes(`Fixture verified article body ${lang}`),`${lang}: body`);assert.ok(!/<meta name="robots" content="noindex/.test(html),`${lang}: robots`);const head=html.split('</head>')[0];
  assert.equal((head.match(/hreflang=|hrefLang=/gi)||[]).length,25,`${lang}: reciprocal alternate count`);assert.ok(head.includes(`https://www.varejoinvestidor.com${path(lang)}`));
  assert.ok(!html.includes('internalAuthorId'),`${lang}: internal author not sent`);return lang;}
 const wanted=(process.env.VI_QA_LOCALES||locales.join(',')).split(',').filter(l=>locales.includes(l));
 // Prove failure semantics first; then check the common locale module and language paths.
 const missing=await fetch(base+'/artigos/qa-seo-not-found',{headers:ua,redirect:'manual',signal:AbortSignal.timeout(120000)});assert.equal(missing.status,404);await missing.text();console.log('PASS legitimate absent article 404');
 const failed=await fetch(base+'/artigos/qa-seo-origin-timeout',{headers:ua,redirect:'manual',signal:AbortSignal.timeout(120000)});assert.ok(failed.status>=500,`temporary outage should be HTTP 5xx, got ${failed.status}`);await failed.text();console.log('PASS temporary outage',failed.status);
 for(const l of wanted)console.log('PASS',await check(l));
 const sitemap=await fetch(base+'/sitemap.xml',{headers:ua});assert.equal(sitemap.status,200);const xml=await sitemap.text();for(const l of locales)assert.ok(xml.includes(`https://www.varejoinvestidor.com${path(l)}`),`sitemap ${l}`);console.log('PASS 24 article sitemap paths');
 console.log(`PASS ${wanted.length}/${wanted.length} selected localized SSR articles with optional taxonomy/related unavailable; actual missing 404, temporary 5xx. Synthetic fixture, no production requests or writes.`);
}catch(e){console.error(e);console.error(logs);process.exitCode=1;}finally{app.kill('SIGTERM');fixture.close();}
