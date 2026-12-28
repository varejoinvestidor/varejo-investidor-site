\set ON_ERROR_STOP on
create role anon;create role authenticated;create role service_role bypassrls;
create schema auth;
create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
grant usage on schema auth to authenticated;
create table public.profiles(id uuid primary key,role text);
create function public.is_publisher_admin() returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from public.profiles where id=auth.uid() and role='admin')$$;
create function public.is_publisher_staff() returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from public.profiles where id=auth.uid() and role in('admin','editor','author','reviewer'))$$;
create type public.article_status as enum('draft','review','scheduled','published','archived');
create table public.articles(id uuid primary key default gen_random_uuid(),title text,slug text,language text,subtitle text,excerpt text,content jsonb,status public.article_status,updated_at timestamptz default now(),unique(language,slug));
alter table public.articles enable row level security;
grant select,insert,update,delete on public.articles to authenticated;
create policy article_staff on public.articles to authenticated using(public.is_publisher_staff()) with check(public.is_publisher_staff());
create table public.affiliate_portal_accounts(auth_user_id uuid,email text);
create table public.private_commercial_fixture(secret text);
insert into public.private_commercial_fixture values('fixture');
alter table public.private_commercial_fixture enable row level security;
grant select on public.private_commercial_fixture to authenticated;
create policy commercial_staff on public.private_commercial_fixture for select to authenticated using(public.is_publisher_staff());
insert into auth.users select ('00000000-0000-0000-0000-00000000000'||n)::uuid,'fixture'||n||'@example.test',now() from generate_series(1,6)n;
insert into public.profiles values('00000000-0000-0000-0000-000000000001','admin'),('00000000-0000-0000-0000-000000000002','editor');
insert into public.affiliate_portal_accounts values('00000000-0000-0000-0000-000000000006','fixture6@example.test');
\ir ../supabase/review/20261228_distribution_observations.sql
\ir ../supabase/review/20261228_editorial_access.sql
-- Prepare real-shaped but synthetic approved parts using the #161 import (not a separate queue).
create function public.fixture_receipt(p_network text,p_account text,p_locale text,p_edition text,p_ref text,p_index int default 1)
returns jsonb language sql immutable as $$
select jsonb_build_object('network',p_network,'account_key',p_account,'locale',p_locale,'level','lobo','format','video',
'edition_key',p_edition,'topic_key','fixture','part_index',p_index,'part_count',case when p_network='threads' then 5 else 1 end,
'part_type',case when p_network='threads' then case when p_index=1 then 'root' else 'reply' end else 'standalone' end,
'edition_at','2026-01-01T11:00:00.000Z','local_tz','America/Sao_Paulo','observed_at','2026-01-01T12:00:00.000Z','verified_at',null,
'environment','tela2','status','ready','reason','none','evidence','none','receipt_id',null,'permalink',null,'source','central','source_ref',p_ref,
'visibility','public','attempts',0,'lock_state','free','approval','yes','prepare_seconds',null,'reserve_seconds',null,'send_seconds',null,'receipt_seconds',null)
$$;
update public.vi_distribution_gate set import_enabled=true;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
select public.vi_distribution_import(jsonb_build_array(
public.fixture_receipt('facebook','fb-pt','pt','edition-a','f1'),public.fixture_receipt('facebook','fb-pt','pt','edition-b','f2'),
public.fixture_receipt('facebook','fb-en','en','edition-c','f3'),public.fixture_receipt('threads','threads-pt','pt','edition-d','f4'),
public.fixture_receipt('threads','threads-pt','pt','edition-d','f5',2),
public.fixture_receipt('whatsapp','whatsapp-harpia-pt','pt',repeat('a',64),repeat('b',64))||'{"visibility":"private","level":"harpia","topic_key":"private-routine","format":"message"}'));
select public.vi_editorial_configure('00000000-0000-0000-0000-000000000003','Muse QA',true,
'[{"network":"facebook","account_key":"fb-pt","locale":"pt","operation":"receipt"},{"network":"threads","account_key":"threads-pt","locale":"pt","operation":"receipt"}]',
'10000000-0000-0000-0000-000000000001');
select public.vi_editorial_configure('00000000-0000-0000-0000-000000000004','Editorial QA',true,
'[{"network":"site","account_key":"publisher","locale":"pt","operation":"article_draft"}]',
'10000000-0000-0000-0000-000000000002');
do $$begin
 begin perform public.vi_editorial_configure('00000000-0000-0000-0000-000000000002','staff',false,'[]','10000000-0000-0000-0000-000000000003');raise exception 'staff provisioned';exception when insufficient_privilege then null;end;
 begin perform public.vi_editorial_configure('00000000-0000-0000-0000-000000000006','affiliate',false,'[]','10000000-0000-0000-0000-000000000004');raise exception 'affiliate provisioned';exception when insufficient_privilege then null;end;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
do $$begin
 begin perform public.vi_editorial_workspace();raise exception 'gate bypass';exception when insufficient_privilege then null;end;
end $$;
reset role;
update public.vi_editorial_gate set enabled=true;
set role authenticated;
do $$declare d jsonb; r jsonb; keya text:='["facebook", "fb-pt", "pt", "edition-a", 1]';begin
 d:=public.vi_editorial_workspace();
 if jsonb_array_length(d->'parts')<>4 or d::text like '%private-routine%' or d::text like '%fb-en%' then raise exception 'workspace scope/PII';end if;
 if (select count(*) from public.private_commercial_fixture)<>0 or (select count(*) from public.vi_distribution_current)<>0 then raise exception 'raw protected data exposed';end if;
 begin perform public.vi_editorial_directory();raise exception 'directory exposed';exception when insufficient_privilege then null;end;
 begin perform public.vi_editorial_configure('00000000-0000-0000-0000-000000000005','forged',false,'[]','10000000-0000-0000-0000-000000000003');raise exception 'grant bypass';exception when insufficient_privilege then null;end;
 begin perform public.vi_distribution_report('2026-01-01','2026-02-01','{}',1,12);raise exception 'global report exposed';exception when insufficient_privilege then null;end;
 begin perform public.vi_editorial_record_receipt('["facebook", "fb-en", "en", "edition-c", 1]','2026-01-01T12:00Z','p1',null,'2026-01-02T12:00Z','20000000-0000-0000-0000-000000000001');raise exception 'wrong account';exception when insufficient_privilege then null;end;
 begin perform public.vi_editorial_record_receipt(keya,'2026-01-01T11:00Z','p1',null,'2026-01-02T12:00Z','20000000-0000-0000-0000-000000000001');raise exception 'stale CAS';exception when invalid_parameter_value then null;end;
 begin perform public.vi_editorial_record_receipt(keya,'2026-01-01T12:00Z',null,'https://example.test/fake','2026-01-02T12:00Z','20000000-0000-0000-0000-000000000001');raise exception 'invalid URL';exception when invalid_parameter_value then null;end;
 r:=public.vi_editorial_record_receipt(keya,'2026-01-01T12:00Z','p1','https://facebook.com/fb-pt/posts/p1','2026-01-02T12:00Z','20000000-0000-0000-0000-000000000001');
 if r->>'status'<>'receipt_recorded' then raise exception 'wrong status';end if;
 r:=public.vi_editorial_record_receipt(keya,'2026-01-01T12:00Z','p1','https://facebook.com/fb-pt/posts/p1','2026-01-03T12:00Z','20000000-0000-0000-0000-000000000001');
 if r->>'repeated'<>'true' then raise exception 'exact replay failed';end if;
 begin perform public.vi_editorial_record_receipt('["facebook", "fb-pt", "pt", "edition-b", 1]','2026-01-01T12:00Z','p1',null,'2026-01-02T12:00Z','20000000-0000-0000-0000-000000000002');raise exception 'duplicate receipt';exception when unique_violation then null;end;
 begin perform public.vi_editorial_save_article(null,null,'pt','wrong','Test','','','Text',false,'30000000-0000-0000-0000-000000000001');raise exception 'article without grant';exception when insufficient_privilege then null;end;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000004',false);
do $$declare r jsonb; id uuid; stamp timestamptz;begin
 if jsonb_array_length(public.vi_editorial_workspace()->'parts')<>0 then raise exception 'social data exposed';end if;
 begin perform public.vi_editorial_save_article(null,null,'en','wrong-locale','Test','','','Text',false,'30000000-0000-0000-0000-000000000001');raise exception 'wrong language';exception when insufficient_privilege then null;end;
 r:=public.vi_editorial_save_article(null,null,'pt','article-fixture','Teste','','','<img onerror=bad> Texto',false,'30000000-0000-0000-0000-000000000001');
 id:=(r->>'id')::uuid;stamp:=(r->>'updated_at')::timestamptz;
 r:=public.vi_editorial_save_article(null,null,'pt','article-fixture','Teste','','','<img onerror=bad> Texto',false,'30000000-0000-0000-0000-000000000001');
 if r->>'repeated'<>'true' or (r->>'id')::uuid<>id then raise exception 'article replay';end if;
 if (select count(*) from public.articles)<>0 then raise exception 'raw article read exposed';end if;
 r:=public.vi_editorial_save_article(id,stamp,'pt','article-fixture','Revisado','','','Texto',true,'30000000-0000-0000-0000-000000000002');
 begin perform public.vi_editorial_save_article(id,(r->>'updated_at')::timestamptz,'pt','article-fixture','Mutação','','','Texto',false,'30000000-0000-0000-0000-000000000003');raise exception 'review mutation';exception when invalid_parameter_value then null;end;
end $$;
reset role;
do $$begin
 if (select count(*) from public.vi_editorial_audit where action='receipt')<>1 then raise exception 'actor audit failed';end if;
 if (select count(*) from public.vi_distribution_observations where status='receipt_recorded')<>1 or (select count(*) from public.vi_distribution_observations where status='confirmed')<>0 then raise exception 'false confirmation';end if;
 if (select count(*) from public.articles where status='review')<>1 then raise exception 'review not saved';end if;
 begin insert into public.profiles values('00000000-0000-0000-0000-000000000003','admin');raise exception 'staff escalation';exception when insufficient_privilege then null;end;
 begin insert into public.affiliate_portal_accounts values('00000000-0000-0000-0000-000000000003','fixture3@example.test');raise exception 'affiliate escalation';exception when insufficient_privilege then null;end;
end $$;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
select public.vi_editorial_configure('00000000-0000-0000-0000-000000000003','Muse QA',false,'[]','10000000-0000-0000-0000-000000000005');
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
do $$begin
 begin perform public.vi_editorial_workspace();raise exception 'revoked identity still allowed';exception when insufficient_privilege then null;end;
end $$;
reset role;set role anon;
do $$begin
 begin perform public.vi_editorial_workspace();raise exception 'anon allowed';exception when insufficient_privilege then null;end;
end $$;
reset role;
select 'PASS: dedicated identities, exact scope, gates, receipt replay/duplicate/CAS, draft and review, revocation and negative access' as result;
