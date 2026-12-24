\set ON_ERROR_STOP on
-- Disposable PostgreSQL fixture only. No connections or production credentials.
do $$ begin if current_database()<>'elite_research_test' then raise exception 'wrong disposable database'; end if; end $$;
create role anon nologin;
create role authenticated nologin;
create schema auth;
grant usage on schema auth to public;
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
create table public.elite_operations(id uuid primary key,asset text,status text,updated_at timestamptz not null,show_public boolean,result_pips integer);
create table public.profiles(id uuid primary key,role text);
create function public.is_elite_editor() returns boolean language sql security definer set search_path=public stable as $$select exists(select 1 from public.profiles where id=auth.uid() and role in ('admin','editor'))$$;
grant select on public.elite_operations to authenticated;
insert into public.profiles values('10000000-0000-4000-8000-000000000001','admin'),('20000000-0000-4000-8000-000000000002','reviewer');
insert into public.elite_operations values('30000000-0000-4000-8000-000000000003','EUR/USD','closed','2026-01-01T15:00:00.123456Z',true,999),('40000000-0000-4000-8000-000000000004','EUR/USD','active','2026-01-01T15:00:00Z',true,999);
\ir ../supabase/review/20261223_elite_research_facts.sql

do $$begin
 if has_table_privilege('anon','public.elite_research_facts','SELECT') or has_table_privilege('authenticated','public.elite_research_facts','INSERT') or has_table_privilege('anon','public.elite_research_fact_view','SELECT') then raise exception 'privilege leak';end if;
 if has_function_privilege('anon','public.save_elite_research_fact(uuid,timestamptz,integer,text,text,date,numeric,text,text,text,text)','EXECUTE') then raise exception 'RPC privilege leak';end if;
end$$;

set role authenticated;
set request.jwt.claim.sub='10000000-0000-4000-8000-000000000001';
do $$begin
 perform public.save_elite_research_fact('30000000-0000-4000-8000-000000000003','2026-01-01T15:00:00.123456Z',0,'forex',null,'2026-01-01',12.5,'pip',null,'broker_statement','fixture');
 raise exception 'write gate failed';
exception when insufficient_privilege then null;end$$;
reset role;
update public.elite_research_settings set writes_enabled=true where singleton;

set role authenticated;
set request.jwt.claim.sub='10000000-0000-4000-8000-000000000001';
do $$declare r int;begin
 r:=public.save_elite_research_fact('30000000-0000-4000-8000-000000000003','2026-01-01T15:00:00.123456Z',0,'forex',null,'2026-01-01',12.50000001,'pip',null,'broker_statement','fixture one');
 if r<>1 then raise exception 'first revision';end if;
 r:=public.save_elite_research_fact('30000000-0000-4000-8000-000000000003','2026-01-01T15:00:00.123456Z',1,'forex',null,'2026-01-01',-1.5,'pip',null,'broker_statement','fixture two');
 if r<>2 then raise exception 'second revision';end if;
 if (select count(*) from public.elite_research_fact_revisions)<>2 then raise exception 'revision audit';end if;
 if (select value from public.elite_research_fact_view) <> '-1.50000000' then raise exception 'exact decimal projection';end if;
 if (select result_pips from public.elite_operations where id='30000000-0000-4000-8000-000000000003')<>999 then raise exception 'legacy mutation';end if;
end$$;
do $$begin
 perform public.save_elite_research_fact('30000000-0000-4000-8000-000000000003','2026-01-01T15:00:00.123456Z',1,'forex',null,'2026-01-01',2,'pip',null,'verified_manual','stale revision');
 raise exception 'revision CAS failed';
exception when serialization_failure then null;end$$;
do $$begin
 perform public.save_elite_research_fact('30000000-0000-4000-8000-000000000003','2026-01-01T15:00:00.123457Z',2,'forex',null,'2026-01-01',2,'pip',null,'verified_manual','stale version');
 raise exception 'operation CAS failed';
exception when serialization_failure then null;end$$;
do $$begin
 perform public.save_elite_research_fact('40000000-0000-4000-8000-000000000004','2026-01-01T15:00:00Z',0,'forex',null,'2026-01-01',2,'pip',null,'verified_manual','open');
 raise exception 'active signal admitted';
exception when invalid_parameter_value then null;end$$;
do $$begin
 perform public.save_elite_research_fact('30000000-0000-4000-8000-000000000003','2026-01-01T15:00:00.123456Z',2,'equity','NASDAQ','2026-01-01',2,'pip',null,'verified_manual','wrong units');
 raise exception 'wrong units admitted';
exception when check_violation then null;end$$;
set request.jwt.claim.sub='20000000-0000-4000-8000-000000000002';
do $$begin
 if exists(select 1 from public.elite_research_facts) or exists(select 1 from public.elite_research_fact_view) then raise exception 'reviewer read leak';end if;
 perform public.save_elite_research_fact('30000000-0000-4000-8000-000000000003','2026-01-01T15:00:00.123456Z',2,'forex',null,'2026-01-01',2,'pip',null,'verified_manual','forbidden');
 raise exception 'reviewer write admitted';
exception when insufficient_privilege then null;end$$;
reset role;
update public.elite_operations set updated_at='2026-01-01T15:00:00.123457Z' where id='30000000-0000-4000-8000-000000000003';
do $$begin if not exists(select 1 from public.elite_research_fact_view where current_version<>operation_version) then raise exception 'stale projection unavailable';end if;end$$;
delete from public.elite_operations where id='30000000-0000-4000-8000-000000000003';
do $$begin if (select count(*) from public.elite_research_fact_revisions)<>2 or exists(select 1 from public.elite_research_facts) then raise exception 'deletion audit failed';end if;end$$;
select 'ELITE RESEARCH SQL FIXTURE PASSED' as result;
