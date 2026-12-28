-- REVIEW ONLY: passive read-model of existing queue and receipt observations.
-- No new publisher/outbox, workflow, triggers on production records or automatic migration.
-- Apply only after separate approval, official database preflight and isolated QA.
begin;
create table public.vi_distribution_gate (
  singleton boolean primary key default true check(singleton),
  import_enabled boolean not null default false
);
insert into public.vi_distribution_gate(singleton,import_enabled) values(true,false);
create table public.vi_distribution_observations (
  id bigint generated always as identity primary key,
  source text not null, source_ref text not null, observed_at timestamptz not null,
  edition_at timestamptz not null, identity_key text not null,
  network text not null, account_key text not null, locale text not null,
  status text not null, receipt_id text, permalink text, part_count integer,
  record jsonb not null check(jsonb_typeof(record)='object'),
  recorded_at timestamptz not null default now(),
  unique(source,source_ref,observed_at)
);
create index vi_dist_identity_idx on public.vi_distribution_observations(identity_key,observed_at desc,id desc);
create index vi_dist_date_idx on public.vi_distribution_observations(edition_at desc,identity_key);
create index vi_dist_receipt_idx on public.vi_distribution_observations(network,account_key,receipt_id) where receipt_id is not null;
alter table public.vi_distribution_observations enable row level security;
alter table public.vi_distribution_gate enable row level security;
revoke all on public.vi_distribution_observations,public.vi_distribution_gate from public,anon,authenticated,service_role;
grant select on public.vi_distribution_observations,public.vi_distribution_gate to authenticated;
create policy vi_dist_read_admin on public.vi_distribution_observations for select to authenticated using ((select public.is_publisher_admin()));
create policy vi_dist_gate_read_admin on public.vi_distribution_gate for select to authenticated using ((select public.is_publisher_admin()));

-- Exact current row per business identity, even when a previously scheduled slot moved
-- outside the requested period. Detect incompatible history and reused evidence, never silently
-- treat accepted, exported, conflicting or expired records as confirmed on destination.
create view public.vi_distribution_current with (security_invoker=true) as
with latest as (
  select distinct on(identity_key) * from public.vi_distribution_observations order by identity_key,observed_at desc,id desc
), histories as (
  select identity_key,count(*) as observation_count,
    bool_or(status='confirmed') as ever_confirmed,
    count(distinct part_count) as expected_counts,
    count(distinct jsonb_build_array(record->>'part_type',record->>'topic_key',record->>'level',record->>'visibility',record->>'format')) as identity_variants,
    count(distinct receipt_id) filter(where status in ('confirmed','receipt_recorded')) as receipt_ids,
    count(distinct permalink) filter(where status in ('confirmed','receipt_recorded')) as links
  from public.vi_distribution_observations group by identity_key
), equal_time as (
  select l.identity_key,count(distinct o.status) as states
  from latest l join public.vi_distribution_observations o on o.identity_key=l.identity_key and o.observed_at=l.observed_at
  group by l.identity_key
), duplicated_ids as (
  select network,account_key,receipt_id from public.vi_distribution_observations
  where receipt_id is not null and status in ('confirmed','receipt_recorded')
  group by network,account_key,receipt_id having count(distinct identity_key)>1
), duplicated_links as (
  select network,account_key,permalink from public.vi_distribution_observations
  where permalink is not null and status in ('confirmed','receipt_recorded')
  group by network,account_key,permalink having count(distinct identity_key)>1
), duplicated_key as (
  select distinct o.identity_key from public.vi_distribution_observations o
  where (o.status in ('confirmed','receipt_recorded')) and (
    exists(select 1 from duplicated_ids d where d.network=o.network and d.account_key=o.account_key and d.receipt_id=o.receipt_id)
    or exists(select 1 from duplicated_links d where d.network=o.network and d.account_key=o.account_key and d.permalink=o.permalink)
  )
)
select l.identity_key,l.edition_at,l.observed_at,l.network,l.account_key,l.locale,l.record,h.observation_count,
  array_remove(array[
    case when (h.ever_confirmed and l.status<>'confirmed') or e.states>1 then 'state_conflict' end,
    case when h.receipt_ids>1 or h.links>1 then 'receipt_conflict' end,
    case when d.identity_key is not null then 'duplicate_receipt' end,
    case when h.expected_counts>1 then 'expected_parts_conflict' end,
    case when h.identity_variants>1 then 'identity_conflict' end
  ],null) as conflict_codes
from latest l join histories h using(identity_key) join equal_time e using(identity_key) left join duplicated_key d using(identity_key);
revoke all on public.vi_distribution_current from public,anon,authenticated,service_role;
grant select on public.vi_distribution_current to authenticated;

-- Strict host and post path allowlist: no invites, credentials, query, media or tracking links.
-- Prefer an opaque/native ID when a platform does not provide a supported public permalink.
create function public.vi_distribution_permalink_ok(p_network text,p_url text)
returns boolean language sql immutable set search_path='' as $$
select p_url is null or (p_network='youtube' and p_url ~ '^https://(www\.)?youtube\.com/watch\?v=[A-Za-z0-9_-]{11}$') or 
(length(p_url)<=300 and p_url !~ '(%|[?&#]|/\.\.?(/|$))' and
 case p_network
 when 'whatsapp' then p_url ~ '^https://(www\.)?whatsapp\.com/channel/[A-Za-z0-9]+/[0-9]+/?$'
 when 'threads' then p_url ~ '^https://(www\.)?threads\.(com|net)/@[A-Za-z0-9_.+-]+/post/[A-Za-z0-9_-]+/?$'
 when 'instagram' then p_url ~ '^https://(www\.)?instagram\.com/((p|reel|reels)/[A-Za-z0-9_-]+|stories/[A-Za-z0-9_.+-]+/[0-9]+)/?$'
 when 'facebook' then p_url ~ '^https://((www|m)\.)?facebook\.com/([A-Za-z0-9_.+-]+/posts|reel|videos|[A-Za-z0-9_.+-]+/videos)/[A-Za-z0-9_-]+/?$'
 when 'x' then p_url ~ '^https://(www\.)?(x|twitter)\.com/[A-Za-z0-9_.+-]+/status/[0-9]+/?$'
 when 'binance' then p_url ~ '^https://(www\.)?binance\.com/([A-Za-z-]+/)?square/(post|article)/[A-Za-z0-9_-]+/?$'
 when 'youtube' then p_url ~ '^https://(youtu\.be/[A-Za-z0-9_-]{11}|(www\.)?youtube\.com/shorts/[A-Za-z0-9_-]{11})/?$'
 when 'tiktok' then p_url ~ '^https://(www\.)?tiktok\.com/@[A-Za-z0-9_.+-]+/video/[0-9]+/?$'
 when 'linkedin' then p_url ~ '^https://(www\.)?linkedin\.com/(posts|feed/update)/[A-Za-z0-9_:-]+/?$'
 when 'okx' then p_url ~ '^https://(www\.)?okx\.com/([A-Za-z-]+/)?(feed|orbit)/post/[A-Za-z0-9_-]+/?$'
 when 'site' then p_url ~ '^https://(www\.)?varejoinvestidor\.com/([a-z]{2}/)?(artigos|articles|insights)/[A-Za-z0-9_-]+/?$'
 else false end)
$$;
revoke all on function public.vi_distribution_permalink_ok(text,text) from public,anon,authenticated,service_role;

-- The only write path is explicitly gated, append-only, with exact-record replay
-- idempotency. Rejection of even one row rolls back the whole batch. No update/delete.
create function public.vi_distribution_import(p_records jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  v jsonb; k text; n text; s text; f text; ptype text; v_index integer; v_count integer;
  obs timestamptz; slot timestamptz; ver timestamptz;
  ident text; existing jsonb; inserted_count integer:=0; skipped_count integer:=0;
  keys text[]:=array['network','account_key','locale','level','format','edition_key','topic_key','part_index','part_count','part_type',
  'edition_at','local_tz','observed_at','verified_at','environment','status','reason','evidence','receipt_id','permalink','source','source_ref',
  'visibility','attempts','lock_state','approval','prepare_seconds','reserve_seconds','send_seconds','receipt_seconds'];
begin
  if not coalesce(public.is_publisher_admin(),false) then raise exception 'insufficient_privilege' using errcode='42501'; end if;
  if not coalesce((select import_enabled from public.vi_distribution_gate where singleton),false) then
    raise exception 'distribution_import_disabled' using errcode='42501';
  end if;
  if p_records is null or jsonb_typeof(p_records)<>'array' or jsonb_array_length(p_records) not between 1 and 250 or pg_column_size(p_records)>1500000 then
    raise exception 'invalid_batch' using errcode='22023';
  end if;
  for v in select value from jsonb_array_elements(p_records) loop
    if jsonb_typeof(v)<>'object' or not (v ?& keys) or exists(select 1 from jsonb_object_keys(v) j where not(j=any(keys))) then
      raise exception 'invalid_metadata_fields' using errcode='22023';
    end if;
    foreach k in array array['network','account_key','locale','level','format','edition_key','topic_key','part_type','edition_at','observed_at','environment','status','reason','evidence','source','source_ref','visibility','lock_state','approval'] loop
      if jsonb_typeof(v->k)<>'string' then raise exception 'invalid_metadata_type' using errcode='22023'; end if;
    end loop;
    foreach k in array array['receipt_id','permalink','local_tz','verified_at'] loop
      if jsonb_typeof(v->k) not in ('string','null') then raise exception 'invalid_nullable_text' using errcode='22023'; end if;
    end loop;
    if (v->>'network') not in ('whatsapp','threads','instagram','facebook','x','binance','youtube','tiktok','linkedin','okx','site') or
       (v->>'locale') not in ('pt','en','es','fr','hi','ar','fa','tr','ja','de','it','ru','id','pl','tl','ko','vi','th','bn','zh','ur','he','uk','ms') or
       (v->>'level') not in ('formiga','lobo','harpia','publico','nd') or
       (v->>'environment') not in ('tela2','servidor','muse','n8n','nd') or
       (v->>'status') not in ('draft','planned','ready','reserved','scheduled','accepted','receipt_recorded','confirmed','held','failed','uncertain','expired','canceled','not_planned') or
       (v->>'reason') not in ('none','access','credential','media','qa','approval','link','quota','reserve','time_window','duplicate','uncertain','platform_error','source_unavailable','not_due','paused','incomplete_receipt','other','nd') or
       (v->>'source') not in ('central','native','muse','n8n_export','publisher') or
       (v->>'evidence') not in ('none','native_ui','provider_read','export_receipt','operator_report','api_accept','publisher_record') or
       (v->>'visibility') not in ('public','private') or
       (v->>'part_type') not in ('standalone','root','reply','message') or
       (v->>'lock_state') not in ('free','reserved','conflict','nd') or
       (v->>'approval') not in ('yes','no','nd') then
      raise exception 'invalid_metadata_enum' using errcode='22023';
    end if;
    n:=v->>'network';s:=v->>'status';f:=v->>'format';ptype:=v->>'part_type';
    if not (case n
      when 'whatsapp' then f in ('text','image','video','message','status','poll','nd')
      when 'threads' then f in ('text','image','carousel','video','poll','nd')
      when 'instagram' then f in ('image','carousel','video','reel','story','nd')
      when 'facebook' then f in ('text','image','carousel','video','reel','story','poll','nd')
      when 'x' then f in ('text','image','carousel','video','poll','nd')
      when 'binance' then f in ('text','image','article','video','poll','nd')
      when 'youtube' then f in ('video','short','nd')
      when 'tiktok' then f in ('video','nd')
      when 'linkedin' then f in ('text','image','carousel','video','article','nd')
      when 'okx' then f in ('text','image','video','article','nd')
      when 'site' then f in ('article','nd') else false end) then raise exception 'invalid_network_format' using errcode='22023'; end if;
    foreach k in array array['account_key','topic_key'] loop
      if v->>k !~ '^[a-z0-9][a-z0-9_.:-]{0,119}$' then raise exception 'invalid_slug' using errcode='22023'; end if;
    end loop;
    foreach k in array array['edition_key','source_ref','receipt_id'] loop
      if v->>k is not null and v->>k !~ '^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$' then raise exception 'invalid_reference' using errcode='22023'; end if;
    end loop;
    foreach k in array array['part_index','part_count','attempts','prepare_seconds','reserve_seconds','send_seconds','receipt_seconds'] loop
      if jsonb_typeof(v->k)='null' and k<>'part_index' then continue; end if;
      if jsonb_typeof(v->k)<>'number' or v->>k !~ '^[0-9]{1,8}$' then raise exception 'invalid_number' using errcode='22023'; end if;
      if (v->>k)::integer>(case when k in ('part_index','part_count') then 20 when k='attempts' then 10000 else 2678400 end) then raise exception 'number_out_of_range' using errcode='22023'; end if;
    end loop;
    v_index:=(v->>'part_index')::integer;v_count:=(v->>'part_count')::integer;
    if v_index<1 or (v_count is not null and v_count<v_index) or (ptype in ('root','standalone') and v_index<>1)
      or (ptype='standalone' and v_count is distinct from 1) or (ptype='reply' and (n not in ('threads','x') or v_index<2))
      or (n='threads' and (ptype not in ('root','reply','standalone') or (v_count is not null and v_count not in (1,5)))) then
      raise exception 'invalid_part' using errcode='22023';
    end if;
    foreach k in array array['edition_at','observed_at','verified_at'] loop
      if k='verified_at' and v->>k is null then continue; end if;
      if v->>k !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{3}Z$' then raise exception 'invalid_instant' using errcode='22023'; end if;
      -- Round-trip catches 24:00:00 and dates PostgreSQL would otherwise normalize.
      if to_char(((v->>k)::timestamptz at time zone 'UTC'),'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')<>v->>k then raise exception 'invalid_instant' using errcode='22023'; end if;
    end loop;
    slot:=(v->>'edition_at')::timestamptz;obs:=(v->>'observed_at')::timestamptz;ver:=(v->>'verified_at')::timestamptz;
    if obs>now()+interval '5 minutes' or (ver is not null and ver>obs) then raise exception 'invalid_observation_time' using errcode='22023'; end if;
    if v->>'local_tz' is not null and (length(v->>'local_tz')>64 or
      (v->>'local_tz'<>'UTC' and v->>'local_tz' !~ '^[A-Za-z_]+(/[A-Za-z0-9_+-]+)+$') or
      not exists(select 1 from pg_catalog.pg_timezone_names where name=v->>'local_tz')) then raise exception 'invalid_timezone' using errcode='22023'; end if;
    if not public.vi_distribution_permalink_ok(n,v->>'permalink') then raise exception 'invalid_permalink' using errcode='22023'; end if;
    if s in ('held','failed','uncertain','expired') and (v->>'reason') in ('none','nd') then raise exception 'reason_required' using errcode='22023'; end if;
    if s in ('confirmed','receipt_recorded') and (ver is null or (v->>'receipt_id' is null and v->>'permalink' is null)
      or (s='confirmed' and (v->>'evidence') not in ('native_ui','provider_read'))
      or (s='receipt_recorded' and (v->>'evidence')<>'export_receipt')) then raise exception 'receipt_required' using errcode='22023'; end if;
    if (v->>'source')='n8n_export' and s='confirmed' then raise exception 'export_not_live_confirmation' using errcode='22023'; end if;
    if (v->>'visibility')='private' then
      if n<>'whatsapp' or (v->>'level')<>'harpia' or (v->>'locale')<>'pt' or (v->>'account_key')<>'whatsapp-harpia-pt'
        or (v->>'topic_key')<>'private-routine' or (v->>'edition_key') !~ '^[a-f0-9]{64}$' or (v->>'source_ref') !~ '^[a-f0-9]{64}$'
        or v->>'permalink' is not null or (v->>'receipt_id' is not null and (v->>'receipt_id') !~ '^[a-f0-9]{64}$') then raise exception 'private_metadata_only' using errcode='22023'; end if;
    elsif (v->>'account_key')='whatsapp-harpia-pt' then raise exception 'private_channel' using errcode='22023';
    end if;
    ident:=jsonb_build_array(n,v->>'account_key',v->>'locale',v->>'edition_key',v_index)::text;
    insert into public.vi_distribution_observations(source,source_ref,observed_at,edition_at,identity_key,network,account_key,locale,status,receipt_id,permalink,part_count,record)
      values(v->>'source',v->>'source_ref',obs,slot,ident,n,v->>'account_key',v->>'locale',s,v->>'receipt_id',v->>'permalink',v_count,v)
      on conflict(source,source_ref,observed_at) do nothing;
    if found then inserted_count:=inserted_count+1;else
      select record into existing from public.vi_distribution_observations where source=v->>'source' and source_ref=v->>'source_ref' and observed_at=obs;
      if existing is distinct from v then raise exception 'observation_conflict_no_write' using errcode='23505'; end if;
      skipped_count:=skipped_count+1;
    end if;
  end loop;
  return jsonb_build_object('inserted',inserted_count,'repeated',skipped_count);
end $$;
revoke all on function public.vi_distribution_import(jsonb) from public,anon,authenticated,service_role;
grant execute on function public.vi_distribution_import(jsonb) to authenticated;

-- One read-only statement for accurate counts/percentiles across the entire requested
-- period. Paginate by edition, retaining siblings (including parts crossing the BRT
-- day) for completeness; never report a capped browser sample as a global total.
create function public.vi_distribution_report(
  p_from timestamptz,p_to timestamptz,p_filters jsonb,p_page integer default 1,p_limit integer default 12
) returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare result jsonb;
begin
  if not coalesce(public.is_publisher_admin(),false) then raise exception 'insufficient_privilege' using errcode='42501';end if;
  if p_from is null or p_to is null or p_to<=p_from or p_to-p_from>interval '91 days'
    or p_page is null or p_page not between 1 and 100000 or p_limit is null or p_limit not between 1 and 25
    or p_filters is null or jsonb_typeof(p_filters)<>'object'
    or exists(select 1 from jsonb_each(p_filters) j where j.key not in ('network','account','locale','format','status','environment','level','reason')
       or jsonb_typeof(j.value)<>'string' or length(j.value#>>'{}')>120) then
    raise exception 'invalid_report_range' using errcode='22023';
  end if;
  with all_rows as materialized (
    select c.*,jsonb_build_array(network,account_key,locale,record->>'edition_key')::text as edition_key,
       case when cardinality(conflict_codes)>0 then 'conflict' else record->>'status' end as state
    from public.vi_distribution_current c
  ), period_rows as materialized (
    select * from all_rows where edition_at>=p_from and edition_at<p_to
  ), filtered as materialized (
    select * from period_rows q
    where (coalesce(p_filters->>'network','')='' or q.network=p_filters->>'network')
      and (coalesce(p_filters->>'account','')='' or q.account_key=p_filters->>'account')
      and (coalesce(p_filters->>'locale','')='' or q.locale=p_filters->>'locale')
      and (coalesce(p_filters->>'format','')='' or q.record->>'format'=p_filters->>'format')
      and (coalesce(p_filters->>'status','')='' or q.state=p_filters->>'status')
      and (coalesce(p_filters->>'environment','')='' or q.record->>'environment'=p_filters->>'environment')
      and (coalesce(p_filters->>'level','')='' or q.record->>'level'=p_filters->>'level')
      and (coalesce(p_filters->>'reason','')='' or q.record->>'reason'=p_filters->>'reason')
  ), selected as (
    select edition_key,max(edition_at) as slot_at from filtered group by edition_key
  ), editions as materialized (
    select q.edition_key,s.slot_at,
       count(*)=(max((q.record->>'part_count')::integer))
       and count(q.record->>'part_count')=count(*)
       and count(distinct q.record->>'part_count')=1
       and count(distinct q.edition_at)=1
       and count(distinct q.record->>'part_index')=count(*)
       and min((q.record->>'part_index')::integer)=1
       and max((q.record->>'part_index')::integer)=count(*)
       and bool_and(q.state='confirmed') as complete
    from all_rows q join selected s using(edition_key) group by q.edition_key,s.slot_at
  ), edition_totals as (
    select count(*) as total,count(*) filter(where complete) as complete,
       greatest(1,ceil(count(*)::numeric/p_limit)::int) as page_count from editions
  ), numbered as (
    select e.edition_key,row_number() over(order by e.slot_at desc,e.edition_key) as rn from editions e
  ), page_keys as (
    select n.edition_key,n.rn from numbered n cross join edition_totals et
      where n.rn>(least(p_page,et.page_count)-1)::bigint*p_limit
        and n.rn<=least(p_page,et.page_count)::bigint*p_limit
  ), details as (
    select coalesce(jsonb_agg(jsonb_build_object('record',r.record,'observation_count',r.observation_count,'conflict_codes',r.conflict_codes)
      order by page_keys.rn,(r.record->>'part_index')::integer),'[]'::jsonb) as rows
    from all_rows r join page_keys using(edition_key)
  ), states as (
    select coalesce(jsonb_object_agg(state,n),'{}'::jsonb) as counts from(select state,count(*) n from filtered group by state) a
  ), reasons as (
    select coalesce(jsonb_object_agg(reason,n),'{}'::jsonb) as counts from(
      select record->>'reason' as reason,count(*) n from filtered where state in('held','failed','expired','uncertain','conflict') group by 1
    ) a
  ), matrix as (
    select coalesce(jsonb_object_agg(network||':'||format,n),'{}'::jsonb) as counts from(
      select network,record->>'format' as format,count(*) n from filtered group by 1,2
    ) a
  ), by_network as (
    select coalesce(jsonb_object_agg(network,jsonb_build_object('total',total,'confirmed',confirmed,'held',held,'uncertain',uncertain)),'{}'::jsonb) counts from(
      select network,count(*) total,count(*) filter(where state='confirmed') confirmed,
        count(*) filter(where state in('held','failed','expired')) held,count(*) filter(where state in('uncertain','conflict')) uncertain
      from filtered group by network
    ) a
  ), by_day as (
    select coalesce(jsonb_object_agg(day,jsonb_build_object('total',total,'confirmed',confirmed)),'{}'::jsonb) counts from(
      select (edition_at at time zone 'America/Sao_Paulo')::date as day,count(*) total,count(*) filter(where state='confirmed') confirmed
      from filtered group by 1
    ) a
  ), by_stage as (
    select coalesce(jsonb_object_agg(stage,jsonb_build_object('n',n,'median',median,'p90',case when n>=5 then p90 end)),'{}'::jsonb) counts from(
      select stage,count(seconds) as n,percentile_cont(.5) within group(order by seconds) filter(where seconds is not null) as median,
        percentile_disc(.9) within group(order by seconds) filter(where seconds is not null) as p90
      from (values('prepare_seconds'),('reserve_seconds'),('send_seconds'),('receipt_seconds')) st(stage)
      left join lateral(select (f.record->>st.stage)::integer as seconds from filtered f) m on true group by stage
    ) a
  ), accounts as (
    select coalesce(jsonb_agg(account_key order by account_key),'[]'::jsonb) keys from(select distinct account_key from period_rows) a
  )
  select jsonb_build_object('total_parts',(select count(*) from filtered),'edition_total',et.total,'complete',et.complete,
    'page',least(p_page,et.page_count),'page_count',et.page_count,
    'states',states.counts,'reasons',reasons.counts,'format_matrix',matrix.counts,
    'by_network',by_network.counts,'by_day',by_day.counts,'stages',by_stage.counts,
    'accounts',accounts.keys,'parts',details.rows)
  into result from edition_totals et cross join states cross join reasons cross join matrix cross join by_network cross join by_day cross join by_stage cross join accounts cross join details;
  return result;
end $$;
revoke all on function public.vi_distribution_report(timestamptz,timestamptz,jsonb,integer,integer) from public,anon,authenticated,service_role;
grant execute on function public.vi_distribution_report(timestamptz,timestamptz,jsonb,integer,integer) to authenticated;
commit;
