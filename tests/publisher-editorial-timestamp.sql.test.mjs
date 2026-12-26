import fs from "node:fs";
import assert from "node:assert/strict";
const {PGlite}=await import(process.env.PGLITE_MODULE??"@electric-sql/pglite");
const db=new PGlite();
try {
 await db.exec(`create role anon; create role authenticated; create role service_role; create table public.articles(id uuid primary key,title text,status text,view_count bigint not null default 0,published_at timestamptz,updated_at timestamptz not null default now());
 create function public.set_updated_at() returns trigger language plpgsql as $$begin new.updated_at:=now();return new;end;$$;create trigger articles_updated_at before update on public.articles for each row execute function public.set_updated_at();`);
 for(const p of ["20260308130000_publisher_public_views.sql","20261222092500_vi_article_view_service_only.sql","20261226222300_publisher_article_editorial_timestamp.sql","20261226222300_publisher_article_editorial_timestamp.sql"]) await db.exec(fs.readFileSync(new URL("../supabase/migrations/"+p,import.meta.url),"utf8"));
 const id="00000000-0000-4000-8000-000000000001", draft="00000000-0000-4000-8000-000000000002";
 await db.query("insert into articles(id,title,status,published_at,updated_at) values($1,'A','published',now()-interval '2 days',now()-interval '1 day'),($2,'B','draft',null,now()-interval '1 day')",[id,draft]);
 const before=(await db.query("select updated_at,view_count from articles where id=$1",[id])).rows[0];
 assert.equal((await db.query("select has_function_privilege('anon','public.increment_article_views(uuid)','EXECUTE') as a, has_function_privilege('service_role','public.increment_article_views(uuid)','EXECUTE') as s")).rows[0].a,false);
 await db.exec("set role service_role");await db.query("select public.increment_article_views($1)",[id]);await db.query("select public.increment_article_views($1)",[draft]);await db.exec("reset role");
 const after=(await db.query("select updated_at,view_count from articles where id=$1",[id])).rows[0];assert.equal(String(before.updated_at),String(after.updated_at));assert.equal(Number(after.view_count),1);
 assert.equal(Number((await db.query("select view_count from articles where id=$1",[draft])).rows[0].view_count),0);
 await db.query("update articles set title='changed' where id=$1",[id]);const revised=(await db.query("select updated_at from articles where id=$1",[id])).rows[0].updated_at;assert.ok(new Date(revised)>new Date(before.updated_at));
 console.log("PASS editorial timestamp: repeatable migration, consent-only service RPC, no lastmod change on view; title edit updates date; draft not counted.");
}finally{await db.close();}
