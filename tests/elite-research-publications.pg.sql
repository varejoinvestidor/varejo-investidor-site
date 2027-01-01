\set ON_ERROR_STOP on
-- Existing disposable fixture creates roles and verifies the first migration.
\ir elite-research-facts.pg.sql
\ir ../supabase/review/elite_research_publications.sql
insert into public.profiles values('50000000-0000-4000-8000-000000000005','editor');
insert into public.elite_operations values
('60000000-0000-4000-8000-000000000006','EUR/USD','closed','2026-01-02T15:00:00Z',true,999),
('70000000-0000-4000-8000-000000000007','AAPL','closed','2026-01-02T15:00:00Z',true,999),
('80000000-0000-4000-8000-000000000008','USD/JPY','closed','2026-01-02T15:00:00Z',false,999);
set role authenticated;
set request.jwt.claim.sub='10000000-0000-4000-8000-000000000001';
select public.save_elite_research_fact('60000000-0000-4000-8000-000000000006','2026-01-02T15:00:00Z',0,'forex',null,'2026-01-02',12.50000001,'pip',null,'broker_statement','private ledger A');
select public.save_elite_research_fact('70000000-0000-4000-8000-000000000007','2026-01-02T15:00:00Z',0,'equity','NASDAQ','2026-01-02',-2.25,'percent',null,'broker_statement','private ledger B');
select public.save_elite_research_fact('80000000-0000-4000-8000-000000000008','2026-01-02T15:00:00Z',0,'forex',null,'2026-01-02',123,'pip',null,'broker_statement','private ledger C');
do $$declare p jsonb;begin
 p:=public.prepare_elite_research_publication('day','2026-01-02');
 if (p->'payload'->>'eligible')::int<>2 or (p->>'privateCount')::int<>1 then raise exception 'coverage incorrect';end if;
 if (p->'payload'->>'schemaVersion')::int<>2 or (select sum((d->>'count')::int) from jsonb_array_elements(p->'payload'->'marketDates') d)<>2 then raise exception 'market breakdown incorrect';end if;
 if (p->'payload'->'marketDates')::text like '%private ledger%' then raise exception 'private leak in chart';end if;
 perform public.publish_elite_research_edition('day','2026-01-02',p->>'digest',2,'ledger',true);
 raise exception 'publication gate failed';exception when insufficient_privilege then null;end$$;
reset role;
update public.elite_research_settings set publications_enabled=true where singleton;
set role authenticated;
set request.jwt.claim.sub='10000000-0000-4000-8000-000000000001';
do $$declare p jsonb; a uuid; b uuid;begin
 p:=public.prepare_elite_research_publication('week','2026-01-02');
 if p->>'from'<>'2025-12-29' or p->>'to'<>'2026-01-04' then raise exception 'week bounds';end if;
 p:=public.prepare_elite_research_publication('day','2026-01-02');
 a:=public.publish_elite_research_edition('day','2026-01-02',p->>'digest',2,'ledger',true);
 b:=public.publish_elite_research_edition('day','2026-01-02',p->>'digest',2,'ledger',true);
 if a<>b or (select count(*) from public.elite_research_publications)<>1 then raise exception 'idempotency';end if;
 if (select payload::text from public.elite_research_publications where id=a) like '%private ledger%' then raise exception 'private leak';end if;
 if (select payload->'groups'->0->>'total' from public.elite_research_publications where id=a) is not null then
  -- First group alphabetically equity/percent must not have a total.
  raise exception 'percentage summed';end if;
end$$;
do $$declare p jsonb;begin
 p:=public.prepare_elite_research_publication('day','2026-01-02');
 perform public.publish_elite_research_edition('day','2026-01-02',p->>'digest',3,'ledger',true);
 raise exception 'unchecked coverage';exception when serialization_failure then null;end$$;
set request.jwt.claim.sub='50000000-0000-4000-8000-000000000005';
do $$begin perform public.prepare_elite_research_publication('day','2026-01-02');raise exception 'editor can certify';exception when insufficient_privilege then null;end$$;
reset role;
do $$begin
 if has_table_privilege('anon','public.elite_research_publication_audit','SELECT') or has_table_privilege('authenticated','public.elite_research_publications','INSERT') or has_function_privilege('anon','public.publish_elite_research_edition(text,date,text,int,text,boolean)','EXECUTE') then raise exception 'public privilege leak';end if;
end$$;
set role anon;
do $$begin if (select count(*) from public.elite_research_publications)<>1 then raise exception 'public edition missing';end if;end$$;
reset role;
update public.elite_operations set updated_at='2026-01-02T15:00:01Z' where id='60000000-0000-4000-8000-000000000006';
set role authenticated;
set request.jwt.claim.sub='10000000-0000-4000-8000-000000000001';
do $$declare p jsonb;begin
 p:=public.prepare_elite_research_publication('day','2026-01-02');
 if (p->>'stale')::int<>1 then raise exception 'stale missing';end if;
 perform public.publish_elite_research_edition('day','2026-01-02',p->>'digest',1,'ledger',true);
 raise exception 'stale published';exception when invalid_parameter_value then null;end$$;
select public.save_elite_research_fact('60000000-0000-4000-8000-000000000006','2026-01-02T15:00:01Z',1,'forex',null,'2026-01-02',14.5,'pip',null,'broker_statement','updated ledger');
do $$declare p jsonb;begin
 p:=public.prepare_elite_research_publication('day','2026-01-02');
 perform public.publish_elite_research_edition('day','2026-01-02',p->>'digest',2,'updated ledger',true);
 if (select count(*) from public.elite_research_publications)<>2 or not exists(select 1 from public.elite_research_publications where edition=1 and payload::text like '%12.50000001%') then raise exception 'snapshot overwritten';end if;
end$$;
reset role;
select 'ELITE PUBLICATION SQL FIXTURE PASSED' as result;
