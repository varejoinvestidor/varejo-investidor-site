import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PGlite } = await import(process.env.PGLITE_MODULE ?? '@electric-sql/pglite');
const db = new PGlite();
try {
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create table public.articles(id bigint primary key, status text, view_count bigint not null, visible boolean not null, updated_at timestamptz not null default now());
    create function public.is_publisher_staff() returns boolean language sql stable security definer set search_path='' as $$ select current_setting('test.staff', true)='yes' $$;
    alter table public.articles enable row level security;
    grant select on public.articles to authenticated;
    create policy "Visible staff rows only" on public.articles for select to authenticated using (visible);
    insert into public.articles(id,status,view_count,visible)
    select i, case i%5 when 0 then 'published' when 1 then 'draft' when 2 then 'review' when 3 then 'scheduled' else 'archived' end, i, true from generate_series(1,1367) i;
    insert into public.articles values(2000,'published',999999,false,now());
    create table public.article_media_events(id bigint generated always as identity primary key, kind text not null, language text, device text, created_at timestamptz not null);
    alter table public.article_media_events enable row level security;
    grant select on public.article_media_events to service_role;
    create policy "Service metrics" on public.article_media_events for select to service_role using (true);
    insert into public.article_media_events(kind,language,device,created_at)
    select case i%4 when 0 then 'banner_impression' when 1 then 'banner_click' when 2 then 'play_click' else 'video_impression' end,
           case i%2 when 0 then 'ja' else 'pt' end, 'mobile', '2026-12-26T00:00:00Z'
    from generate_series(1,24000) i;
    insert into public.article_media_events(kind,language,device,created_at) values ('banner_impression','ja','desktop','2026-12-24T00:00:00Z'), ('banner_impression','ja','mobile','2026-12-20T00:00:00Z');
  `);
  const migration = readFileSync(new URL('../supabase/migrations/20261226222500_publisher_dashboard_counts.sql', import.meta.url), 'utf8');
  await db.exec(migration); await db.exec(migration);
  const permissions = (await db.query(`select
    has_function_privilege('anon','public.publisher_dashboard_counts()','EXECUTE') as anon_dashboard,
    has_function_privilege('authenticated','public.publisher_dashboard_counts()','EXECUTE') as staff_dashboard,
    has_function_privilege('authenticated','public.publisher_article_media_counts(timestamptz,text,text)','EXECUTE') as user_media,
    has_function_privilege('service_role','public.publisher_article_media_counts(timestamptz,text,text)','EXECUTE') as service_media`)).rows[0];
  assert.deepEqual(permissions, { anon_dashboard:false, staff_dashboard:true, user_media:false, service_media:true });
  const before = (await db.query('select updated_at from public.articles where id=1')).rows[0];
  await db.exec("set role authenticated; set test.staff='no';");
  assert.equal((await db.query('select * from public.publisher_dashboard_counts()')).rows.length,0);
  await db.exec("set test.staff='yes';");
  const got = (await db.query('select * from public.publisher_dashboard_counts()')).rows[0];
  assert.deepEqual(Object.fromEntries(Object.entries(got).map(([k,v])=>[k,Number(v)])), { published:273,draft:274,review:274,scheduled:273,views:1367*1368/2 });
  await db.exec('reset role; set role service_role;');
  const all = (await db.query("select * from public.publisher_article_media_counts('2026-12-25T00:00:00Z',null,null)")).rows[0];
  assert.deepEqual(Object.values(all).map(Number),[6000,6000,6000,6000]);
  const filtered = (await db.query("select * from public.publisher_article_media_counts('2026-12-23T00:00:00Z','ja','mobile')")).rows[0];
  assert.deepEqual(Object.values(filtered).map(Number),[6000,0,6000,0]);
  const date = (await db.query("select * from public.publisher_article_media_counts('2026-12-27T00:00:00Z',null,null)")).rows[0];
  assert.deepEqual(Object.values(date).map(Number),[0,0,0,0]);
  await db.exec('reset role');
  const after = (await db.query('select updated_at from public.articles where id=1')).rows[0];
  assert.equal(String(before.updated_at),String(after.updated_at));
  console.log('PASS aggregates: repeatable migration, ACL, invoker RLS, 1367 visible rows and 24000 events, date/language/device filters, unchanged timestamps.');
} finally { await db.close(); }
