-- REVIEW ONLY: install after elite_research_facts in an isolated copy of the verified Elite schema.
-- Public payload is generated in the database, never supplied by the browser.
begin;
set local lock_timeout = '5s';
alter table public.elite_research_settings add column publications_enabled boolean not null default false;
create table public.elite_research_publications (
  id uuid primary key default gen_random_uuid(),
  period_kind text not null check(period_kind in ('day','week','month')),
  start_on date not null, end_on date not null check(end_on>=start_on),
  edition integer not null check(edition>0),
  published_at timestamptz not null default now(),
  payload jsonb not null check(jsonb_typeof(payload)='object'),
  unique(period_kind,start_on,end_on,edition)
);
create index elite_research_publications_catalog_idx on public.elite_research_publications(end_on desc,published_at desc,id desc);
create table public.elite_research_publication_audit (
  publication_id uuid primary key references public.elite_research_publications(id),
  reviewed_by uuid not null,
  expected_count integer not null check(expected_count>=0),
  ledger_ref text not null check(char_length(btrim(ledger_ref)) between 1 and 200),
  source_digest text not null check(source_digest ~ '^[a-f0-9]{64}$')
);
alter table public.elite_research_publications enable row level security;
alter table public.elite_research_publication_audit enable row level security;
revoke all on public.elite_research_publications, public.elite_research_publication_audit from public, anon, authenticated;
grant select on public.elite_research_publications to anon,authenticated;
create policy elite_research_published_read on public.elite_research_publications for select to anon,authenticated using(true);
-- The audit is private and not granted to any client role.

create function public.prepare_elite_research_publication(p_kind text,p_anchor date)
returns jsonb language plpgsql security definer set search_path='' stable as $$
declare v_from date; v_to date; v_result jsonb;
begin
  if auth.uid() is null or not exists(select 1 from public.profiles where id=auth.uid() and role='admin') then
    raise exception 'admin required' using errcode='42501';
  end if;
  if p_anchor is null or p_anchor<date '2018-01-01' or p_anchor>(now() at time zone 'America/Sao_Paulo')::date or p_kind is null then
    raise exception 'invalid period' using errcode='22023';
  end if;
  case p_kind
    when 'day' then v_from:=p_anchor; v_to:=p_anchor;
    when 'week' then v_from:=date_trunc('week',p_anchor::timestamp)::date; v_to:=v_from+6;
    when 'month' then v_from:=date_trunc('month',p_anchor::timestamp)::date; v_to:=(v_from+interval '1 month - 1 day')::date;
    else raise exception 'invalid period' using errcode='22023';
  end case;
  with facts as materialized (
    select f.operation_id, f.operation_version, f.revision, f.closed_on, f.asset, f.market, f.unit, f.currency, f.venue, f.value,
           o.updated_at as current_version, o.asset as current_asset, o.status as current_status, o.show_public,
           (o.status='closed' and o.asset=f.asset and o.updated_at=f.operation_version and o.show_public is true) as eligible
    from public.elite_research_facts f join public.elite_operations o on o.id=f.operation_id
    where f.closed_on between v_from and v_to
  ), groups as (
    select market,unit,case when unit='money' then currency end as currency,
      case when unit in ('index_point','price_point') then asset end as instrument,
      case when unit in ('index_point','price_point') then venue end as venue,
      count(*)::int as count, count(*) filter(where value>0)::int as wins, count(*) filter(where value<0)::int as losses,
      count(*) filter(where value=0)::int as neutral, case when unit<>'percent' then sum(value)::text end as total,
      min(value)::text as min,max(value)::text as max
    from facts where eligible
    group by market,unit,case when unit='money' then currency end,
      case when unit in ('index_point','price_point') then asset end,
      case when unit in ('index_point','price_point') then venue end
  ), dates as (
    select closed_on as day,count(*)::int as count from facts where eligible group by closed_on
  ), market_dates as (
    select closed_on as day,market,count(*)::int as count from facts where eligible group by closed_on,market
  ), summary as (
    select jsonb_build_object('schemaVersion',2,'eligible',(select count(*)::int from facts where eligible),
      'groups',coalesce((select jsonb_agg(to_jsonb(g) order by market,unit,currency,instrument,venue) from groups g),'[]'::jsonb),
      'dates',coalesce((select jsonb_agg(to_jsonb(d) order by day) from dates d),'[]'::jsonb),
      'marketDates',coalesce((select jsonb_agg(to_jsonb(d) order by day,market) from market_dates d),'[]'::jsonb)) as payload,
      (select count(*)::int from facts where show_public is true and eligible is not true) as stale,
      (select count(*)::int from facts where show_public is not true) as private_count,
      encode(sha256(convert_to(coalesce((select jsonb_agg(to_jsonb(f) order by operation_id) from facts f),'[]'::jsonb)::text,'UTF8')),'hex') as digest
  )
  select jsonb_build_object('kind',p_kind,'from',v_from,'to',v_to,'closed',v_to<(now() at time zone 'America/Sao_Paulo')::date,
    'enabled',(select publications_enabled from public.elite_research_settings where singleton),
    'stale',stale,'privateCount',private_count,'digest',digest,'payload',payload) into v_result from summary;
  return v_result;
end $$;
revoke all on function public.prepare_elite_research_publication(text,date) from public,anon,authenticated;
grant execute on function public.prepare_elite_research_publication(text,date) to authenticated;

create function public.publish_elite_research_edition(p_kind text,p_anchor date,p_digest text,p_expected_count int,p_ledger_ref text,p_confirm boolean)
returns uuid language plpgsql security definer set search_path='' as $$
declare v_preview jsonb; v_from date; v_to date; v_edition int; v_id uuid;
begin
  if auth.uid() is null or not exists(select 1 from public.profiles where id=auth.uid() and role='admin') then
    raise exception 'admin required' using errcode='42501';
  end if;
  if not exists(select 1 from public.elite_research_settings where singleton and publications_enabled) then
    raise exception 'publishing disabled' using errcode='42501';
  end if;
  if p_confirm is not true or p_expected_count is null or p_expected_count<0 or p_digest is null
    or p_digest !~ '^[a-f0-9]{64}$' or p_ledger_ref is null or char_length(btrim(p_ledger_ref)) not between 1 and 200 then
    raise exception 'coverage certification required' using errcode='22023';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('elite-research-facts-v1',0));
  v_preview:=public.prepare_elite_research_publication(p_kind,p_anchor);
  v_from:=(v_preview->>'from')::date; v_to:=(v_preview->>'to')::date;
  perform pg_advisory_xact_lock(hashtextextended('elite-edition:'||p_kind||':'||v_from::text,0));
  -- Refresh under the serialized publication lock. Only the resulting frozen payload is inserted.
  v_preview:=public.prepare_elite_research_publication(p_kind,p_anchor);
  if (v_preview->>'digest') is distinct from p_digest or (v_preview->'payload'->>'eligible')::int<>p_expected_count then
    raise exception 'source changed; review again' using errcode='40001';
  end if;
  if (v_preview->>'enabled')::boolean is not true or (v_preview->>'closed')::boolean is not true or (v_preview->>'stale')::int<>0 then
    raise exception 'uncertified period or stale public facts' using errcode='22023';
  end if;
  -- Idempotency on identical source snapshot. A correction creates a new immutable edition.
  select p.id into v_id from public.elite_research_publications p join public.elite_research_publication_audit a on a.publication_id=p.id
   where p.period_kind=p_kind and p.start_on=v_from and p.end_on=v_to and a.source_digest=p_digest
     and p.edition=(select max(q.edition) from public.elite_research_publications q where q.period_kind=p_kind and q.start_on=v_from and q.end_on=v_to)
   limit 1;
  if v_id is not null then return v_id; end if;
  select coalesce(max(edition),0)+1 into v_edition from public.elite_research_publications
   where period_kind=p_kind and start_on=v_from and end_on=v_to;
  insert into public.elite_research_publications(period_kind,start_on,end_on,edition,payload)
   values(p_kind,v_from,v_to,v_edition,v_preview->'payload') returning id into v_id;
  insert into public.elite_research_publication_audit(publication_id,reviewed_by,expected_count,ledger_ref,source_digest)
   values(v_id,auth.uid(),p_expected_count,btrim(p_ledger_ref),p_digest);
  return v_id;
end $$;
revoke all on function public.publish_elite_research_edition(text,date,text,int,text,boolean) from public,anon,authenticated;
grant execute on function public.publish_elite_research_edition(text,date,text,int,text,boolean) to authenticated;
notify pgrst,'reload schema';
commit;
