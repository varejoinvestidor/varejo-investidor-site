import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { test } from "node:test";
const {PGlite}=await import(process.env.VI_PGLITE_MODULE??'@electric-sql/pglite');
const migration=await readFile(new URL('../supabase/migrations/20261222110000_vi_translation_import_atomic.sql',import.meta.url),'utf8');
const rollback=await readFile(new URL('../docs/vi-translation-import-rollback.sql',import.meta.url),'utf8');
const id='11111111-1111-1111-1111-111111111111', group='22222222-2222-2222-2222-222222222222';
const uid='33333333-3333-3333-3333-333333333333', date='2026-12-01T00:00:00Z';
async function fixture(){
  const db=new PGlite();
  await db.exec(`
    create role anon;create role authenticated;
    create schema auth;
    create function auth.uid() returns uuid language sql stable as $$ select '${uid}'::uuid $$;
    create function public.current_user_role() returns text language sql stable as $$ select current_setting('vi.role',true) $$;
    create table public.articles(
      id uuid primary key default gen_random_uuid(), translation_group_id uuid not null,
      title text,slug text,subtitle text,excerpt text,content jsonb,cover_image text,author_id uuid,category_id uuid,
      language text not null,status text,sources jsonb,references_text text,
      published_at timestamptz,updated_at timestamptz not null default now(),
      constraint articles_slug_language_unique unique(language,slug));
    create table public.article_translations(translation_group_id uuid not null, article_id uuid primary key references public.articles(id),language text not null,unique(translation_group_id,language));
    alter table public.articles enable row level security;
    alter table public.article_translations enable row level security;
    grant usage on schema auth to authenticated,anon;
    grant select,insert,update on public.articles to authenticated;
    grant select,insert on public.article_translations to authenticated;
    create policy fixture_read on public.articles for select to authenticated using (true);
    create policy fixture_lock on public.articles for update to authenticated using (public.current_user_role() in ('editor','admin'));
    create policy fixture_insert on public.articles for insert to authenticated with check (author_id=auth.uid() and status='draft' and public.current_user_role() in ('admin','editor','author'));
    create policy fixture_link on public.article_translations for all to authenticated using (public.current_user_role() in ('admin','editor','author'));
    insert into public.articles(id,translation_group_id,title,slug,subtitle,excerpt,content,cover_image,language,status,published_at,updated_at) values
    ('${id}','${group}','Original PT','origem','Sub','Excerpt','{"type":"doc","content":[]}','https://example.test/a.webp','pt','published','${date}','${date}');
  `);
  return db;
}
function insert(db,locale,slug='proposed',stamp=date){
  return db.query('select * from public.vi_create_translation_draft($1,$2,$3,$4)',[id,locale,JSON.stringify({title:'New title',subtitle:'Localized subtitle',excerpt:'Localized excerpt',slug,content:{type:'doc',content:[{type:'paragraph'}]}}),stamp]);
}
test('fails closed on dirty baseline, with no schema partial change',async()=>{
 const db=await fixture();
 await db.exec(`insert into public.articles(translation_group_id,language,slug) values ('${group}','pt','other-slug');`);
 await assert.rejects(db.exec(migration),/precheck failed/);
 await db.exec('rollback');
 const c=(await db.query("select count(*) from pg_constraint where conname='vi_articles_group_language_unique'")).rows[0].count;
 assert.equal(Number(c),0);await db.close();
});
test('insert once, conflict for different slug in same group, empty result denied after source changed, rollback preserves',async()=>{
 const db=await fixture(); await db.exec(migration); await db.exec("set role authenticated;set vi.role='editor'");
 const first=(await insert(db,'en')).rows[0];assert.equal(first.receipt,'created');assert.ok(first.article_id);
 assert.equal((await insert(db,'en','another')).rows[0].receipt,'conflict');
 assert.equal((await insert(db,'de','target','2025-01-01')).rows[0].receipt,'source_changed');
 const data=(await db.query("select title,status,author_id,cover_image from public.articles where id=$1",[first.article_id])).rows[0];
 assert.deepEqual(data,{title:'New title',status:'draft',author_id:uid,cover_image:'https://example.test/a.webp'});
 assert.equal(Number((await db.query('select count(*) from public.article_translations')).rows[0].count),1);
 await db.exec('reset role');await db.exec(rollback);
 assert.equal(Number((await db.query("select count(*) from public.articles where language='en'")).rows[0].count),1);await db.close();
});
test('RLS/staff ACL, legacy reader can create own draft, no overwrite',async()=>{
 const db=await fixture();await db.exec(migration);
 await db.exec('set role anon');
 await assert.rejects(insert(db,'de'),/permission denied/);
 await db.exec("reset role;set role authenticated;set vi.role='author'");
 await assert.rejects(insert(db,'de'),/editor permission required/);
 const legacy=()=>db.query('select * from public.vi_create_translation_draft($1,$2)',[id,'fr']);
 assert.equal((await legacy()).rows[0].receipt,'created');assert.equal((await legacy()).rows[0].receipt,'conflict');
 await db.close();
});
test('linking error is atomic; no partially created article',async()=>{
 const db=await fixture();await db.exec(migration);
 await db.exec('drop policy fixture_link on public.article_translations;set role authenticated;set vi.role=\'editor\'');
 await assert.rejects(insert(db,'de'),/row-level security/);
 assert.equal(Number((await db.query("select count(*) from public.articles where language='de'")).rows[0].count),0);
 await db.close();
});

test('two submissions enqueued on one engine with different slugs yield one linked draft',async()=>{
 const db=await fixture(); await db.exec(migration);await db.exec("set role authenticated;set vi.role='editor'");
 const outcomes=await Promise.all([insert(db,'en','slug-a'),insert(db,'en','slug-b')]);
 assert.deepEqual(outcomes.map(x=>x.rows[0].receipt).sort(),['conflict','created']);
 assert.equal(Number((await db.query("select count(*) from public.articles where language='en'")).rows[0].count),1);
 assert.equal(Number((await db.query("select count(*) from public.article_translations where language='en'")).rows[0].count),1);
 await db.close();
});
