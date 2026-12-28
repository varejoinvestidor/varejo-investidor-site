-- REVIEW ONLY. Apply first to a disposable Elite staging database, never to the articles project.
-- One-to-one typed supplement to the existing signal; no rewrite/backfill of elite_operations.
begin;
set local lock_timeout = '5s';

create table public.elite_research_facts (
  operation_id uuid primary key references public.elite_operations(id) on delete cascade,
  operation_version timestamptz not null,
  asset text not null,
  market text not null check(market in ('forex','index','commodity','crypto','equity','etf','other')),
  venue text check(venue is null or char_length(venue) between 1 and 64),
  closed_on date not null,
  value numeric(22,8) not null check(value::text not in ('NaN','Infinity','-Infinity')),
  unit text not null check(unit in ('pip','index_point','price_point','percent','money')),
  currency text check(currency is null or currency ~ '^[A-Z]{3}$'),
  source_kind text not null check(source_kind in ('broker_statement','official_signal_close','verified_manual')),
  evidence_ref text not null check(char_length(btrim(evidence_ref)) between 1 and 200),
  revision int not null check(revision > 0),
  verified_by uuid not null,
  verified_at timestamptz not null default now(),
  check((market not in ('equity','etf') or venue is not null)),
  check((unit <> 'pip' or market = 'forex') and (unit <> 'index_point' or market = 'index')),
  check((unit = 'money' and currency is not null) or (unit <> 'money' and currency is null))
);
create index elite_research_facts_closed_on_idx on public.elite_research_facts(closed_on);
-- Audit survives deletion of the source signal. No FK/on-delete cascade on the audit history.
create table public.elite_research_fact_revisions (
  operation_id uuid not null,
  revision int not null check(revision > 0),
  actor uuid not null,
  recorded_at timestamptz not null default now(),
  payload jsonb not null,
  primary key(operation_id,revision)
);

-- Database-level write gate, disabled by default, even if an authenticated editor calls the RPC directly.
create table public.elite_research_settings (
  singleton boolean primary key default true check(singleton),
  writes_enabled boolean not null default false
);
insert into public.elite_research_settings(singleton,writes_enabled) values(true,false);
alter table public.elite_research_settings enable row level security;
revoke all on public.elite_research_settings from public, anon, authenticated;

alter table public.elite_research_facts enable row level security;
alter table public.elite_research_fact_revisions enable row level security;
revoke all on public.elite_research_facts, public.elite_research_fact_revisions from public, anon, authenticated;
grant select on public.elite_research_facts, public.elite_research_fact_revisions to authenticated;
create policy elite_research_facts_staff_read on public.elite_research_facts for select to authenticated using (public.is_elite_editor());
create policy elite_research_revisions_staff_read on public.elite_research_fact_revisions for select to authenticated using (public.is_elite_editor());

-- Read-only staff projection preserves exact numeric strings, and joins the current signal version.
create view public.elite_research_fact_view with (security_invoker=true) as
select f.operation_id, f.operation_version, f.asset, f.market, f.venue, f.closed_on, f.value::text as value,
       f.unit, f.currency, f.source_kind, f.evidence_ref, f.revision, f.verified_at,
       o.asset as current_asset, o.status as current_status, o.updated_at as current_version, o.show_public
from public.elite_research_facts f join public.elite_operations o on o.id=f.operation_id;
revoke all on public.elite_research_fact_view from public,anon,authenticated;
grant select on public.elite_research_fact_view to authenticated;

-- Only this RPC writes to either table. It locks the source signal and performs CAS on both versions.
-- No service-role key in UI, no client-provided actor, no changes to legacy columns.
create function public.save_elite_research_fact(
  p_operation_id uuid, p_expected_operation_version timestamptz, p_expected_revision integer,
  p_market text, p_venue text, p_closed_on date, p_value numeric, p_unit text, p_currency text,
  p_source_kind text, p_evidence_ref text
) returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_op public.elite_operations%rowtype;
  v_old public.elite_research_facts%rowtype;
  v_new public.elite_research_facts%rowtype;
  v_revision integer;
begin
  if v_actor is null or public.is_elite_editor() is not true then
    raise exception 'forbidden' using errcode='42501';
  end if;
  if not exists(select 1 from public.elite_research_settings where singleton and writes_enabled) then
    raise exception 'research writes disabled' using errcode='42501';
  end if;
  -- Serialize fact changes with certification; neither path mutates legacy operation records.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('elite-research-facts-v1',0));
  select * into v_op from public.elite_operations where id=p_operation_id for update;
  if not found or v_op.status <> 'closed' then raise exception 'closed signal required' using errcode='22023'; end if;
  if v_op.updated_at is distinct from p_expected_operation_version then raise exception 'signal changed; reload' using errcode='40001'; end if;
  if p_closed_on is null or p_closed_on > (now() at time zone 'America/Sao_Paulo')::date or p_closed_on < date '2018-01-01' then
    raise exception 'invalid verified close date' using errcode='22023';
  end if;
  if p_value is null or p_value::text in ('NaN','Infinity','-Infinity') or abs(p_value) >= 100000000000000 or scale(p_value)>8 then
    raise exception 'invalid exact result' using errcode='22023';
  end if;
  select * into v_old from public.elite_research_facts where operation_id=p_operation_id for update;
  if coalesce(v_old.revision,0) is distinct from p_expected_revision then raise exception 'revision changed; reload' using errcode='40001'; end if;
  -- If a fact was removed by cascading deletion and the UUID was restored, its revision must not be reused.
  select coalesce(max(revision),0)+1 into v_revision from public.elite_research_fact_revisions where operation_id=p_operation_id;
  insert into public.elite_research_facts(operation_id,operation_version,asset,market,venue,closed_on,value,unit,currency,source_kind,evidence_ref,revision,verified_by,verified_at)
  values(p_operation_id,v_op.updated_at,v_op.asset,p_market,nullif(btrim(p_venue),''),p_closed_on,p_value,p_unit,nullif(upper(btrim(p_currency)),''),p_source_kind,btrim(p_evidence_ref),v_revision,v_actor,now())
  on conflict(operation_id) do update set operation_version=excluded.operation_version, asset=excluded.asset, market=excluded.market, venue=excluded.venue,
    closed_on=excluded.closed_on,value=excluded.value,unit=excluded.unit,currency=excluded.currency,source_kind=excluded.source_kind,evidence_ref=excluded.evidence_ref,
    revision=excluded.revision,verified_by=excluded.verified_by,verified_at=excluded.verified_at
  returning * into v_new;
  insert into public.elite_research_fact_revisions(operation_id,revision,actor,payload)
  values (p_operation_id,v_revision,v_actor,to_jsonb(v_new));
  return v_revision;
end;
$$;
revoke all on function public.save_elite_research_fact(uuid,timestamptz,integer,text,text,date,numeric,text,text,text,text) from public,anon,authenticated;
grant execute on function public.save_elite_research_fact(uuid,timestamptz,integer,text,text,date,numeric,text,text,text,text) to authenticated;
notify pgrst, 'reload schema';
commit;
