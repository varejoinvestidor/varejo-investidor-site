-- REVIEW ONLY: incremental Central Operacional revision, after the existing 20261230 migration.
-- No production execution, credentials, receipt/status mutation, publication, automatic Slack send or grant expansion.
-- Require exact reviewed RPC bodies; fail closed for an unreviewed installation or replay.
-- Existing claims, route reservations and historical day quotas remain intact.
begin;
do $$begin
 if coalesce((select md5(prosrc) from pg_proc where oid=to_regprocedure('public.vi_ops_command(text,text,bigint,jsonb,uuid)')),'') <> '1554faadc1b5a5f81cce1b5181d24c88'
 or coalesce((select md5(prosrc) from pg_proc where oid=to_regprocedure('public.vi_ops_snapshot(text,text,text,text,int,timestamptz,timestamptz,uuid,text,text,text)')),'') <> '75839d4fb27d58d5eaa62b7ed083f660'
 then raise exception 'ops_v2_revision_mismatch' using errcode='55000';end if;
 if not exists(select 1 from vi_ops.gate where singleton and not writes_enabled) then
 raise exception 'ops_v2_requires_closed_gate' using errcode='55000';end if;
end$$;

-- Daily claims retain their original ledger and foreign key. A persistent rolling policy is
-- optional per exact network/account; legacy callers continue using the civil-day quota.
alter table vi_ops.route add column released_at timestamptz;
alter table vi_ops.quota add column window_mode text not null default 'calendar_day'
 check(window_mode in ('calendar_day','rolling_24h'));
create table vi_ops.quota_policy (
 network text not null, account_key text not null, tz text not null,
 window_mode text not null check(window_mode in ('calendar_day','rolling_24h')),
 capacity int not null check(capacity>=0),
 min_interval_seconds int not null check(min_interval_seconds between 0 and 86400),
 updated_at timestamptz not null default clock_timestamp(),
 primary key(network,account_key)
);
alter table vi_ops.quota_policy enable row level security;
revoke all on vi_ops.quota_policy from public,anon,authenticated,service_role;
create index vi_ops_claim_rolling_idx on vi_ops.claim(network,account_key,claimed_at desc);
create index vi_ops_route_reserved_idx on vi_ops.route(reserved_by,environment) where reserved_by is not null;
create index vi_ops_route_release_idx on vi_ops.route(environment,released_at desc) where released_at is not null;

-- Canonical, closed set; a client cannot invent tab/session IDs or split a shared WhatsApp tab
-- by language, group or agent. Unknown/orphaned Tela 2 routes are pessimistically exclusive.
create function vi_ops.route_resource(p_network text,p_environment text) returns text
language sql immutable set search_path='' as $$
 select case when p_environment='tela2' then case when p_network in ('facebook','instagram') then 'tela2:meta'
 when p_network in ('whatsapp','threads','youtube','x','binance','tiktok','linkedin','okx')
 then 'tela2:'||p_network else 'tela2:unknown' end else null end
$$;

-- Same actor remains exclusive globally. Local tabs are shared across actors, by resource.
-- Shared/exclusive barrier serializes an unknown resource against all known tab resources;
-- different known tabs do not block each other. Expiry is never an automatic release.
create function vi_ops.require_free_resource(p_target text,p_owner uuid,p_network text,p_environment text)
returns void language plpgsql set search_path='' as $$
declare k text:=vi_ops.route_resource(p_network,p_environment);
begin
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,94));
 if k='tela2:unknown' then perform pg_advisory_xact_lock(97542);
 elsif k is not null then
  perform pg_advisory_xact_lock_shared(97542);
  perform pg_advisory_xact_lock(hashtextextended(k,95));
 end if;
 if exists(select 1 from vi_ops.route x left join vi_ops.destinations source on source.destination_key=x.destination_key
  where x.destination_key<>p_target and x.reserved_by is not null and
  (x.reserved_by=p_owner or (k is not null and x.environment='tela2' and
   (k='tela2:unknown' or vi_ops.route_resource(source.network,x.environment) in (k,'tela2:unknown')))))
 then raise exception 'session_reserved' using errcode='22023';end if;
 -- Local cooldown is tab-scoped and begins only after a native-proof reconciliation.
 -- Meta's Facebook/Instagram routes share the conservative Business Suite resource.
 if k is not null and exists(select 1 from vi_ops.route x left join vi_ops.destinations source on source.destination_key=x.destination_key
  where x.environment='tela2' and x.released_at>clock_timestamp()-interval '5 minutes' and
  (k='tela2:unknown' or vi_ops.route_resource(source.network,x.environment) in (k,'tela2:unknown')))
 then raise exception 'resource_cooldown' using errcode='22023';end if;
end$$;

-- Uniform account lock: no day-boundary race between setting capacity and rolling claims.
create function vi_ops.lock_quota_account(p_network text,p_account text) returns void
language sql set search_path='' as $$
 select pg_advisory_xact_lock(hashtextextended(jsonb_build_array(p_network,p_account)::text,93))
$$;

-- Called only by the gated command after direction and destination scope validation.
-- A persistent rolling policy is configured for the current local date; no silent downgrade
-- after midnight. Switching to civil days requires an explicit choice and an empty rolling
-- window. Old clients omitting window_mode preserve the existing account policy.
create function vi_ops.configure_quota(p_network text,p_account text,p_payload jsonb) returns void
language plpgsql set search_path='' as $$
declare policy vi_ops.quota_policy%rowtype; z text:=p_payload->>'tz'; local_date date;
 cap integer:=(p_payload->>'capacity')::integer; gap integer:=coalesce((p_payload->>'min_interval_seconds')::integer,0);
 mode text; used bigint; stamp timestamptz;
begin
 if not exists(select 1 from pg_catalog.pg_timezone_names where name=z) then raise exception 'invalid_timezone' using errcode='22023';end if;
 local_date:=(p_payload->>'local_day')::date;
 if local_date is null or cap is null or cap<0 or gap not between 0 and 86400 then raise exception 'invalid_quota' using errcode='22023';end if;
 perform vi_ops.lock_quota_account(p_network,p_account);
 stamp:=clock_timestamp();
 select * into policy from vi_ops.quota_policy q where q.network=p_network and q.account_key=p_account for update;
 mode:=coalesce(p_payload->>'window_mode',policy.window_mode,'calendar_day');
 if mode not in ('calendar_day','rolling_24h') then raise exception 'invalid_quota_window' using errcode='22023';end if;
 if policy.account_key is not null and policy.tz is distinct from z then raise exception 'quota_timezone_change' using errcode='22023';end if;
 if (mode='rolling_24h' or policy.window_mode='rolling_24h') and local_date<>(stamp at time zone z)::date
 then raise exception 'rolling_quota_current_day_required' using errcode='22023';end if;
 if policy.window_mode='rolling_24h' and mode='calendar_day' and exists(select 1 from vi_ops.claim c
  where c.network=p_network and c.account_key=p_account and c.claimed_at>=stamp-interval '24 hours')
 then raise exception 'rolling_window_active' using errcode='22023';end if;
 select count(*) into used from vi_ops.claim c where c.network=p_network and c.account_key=p_account
  and case when mode='rolling_24h' then c.claimed_at>=stamp-interval '24 hours' else c.local_day=local_date end;
 if cap<used then raise exception 'quota_in_use' using errcode='22023';end if;
 insert into vi_ops.quota(network,account_key,tz,local_day,capacity,min_interval_seconds,window_mode)
 values(p_network,p_account,z,local_date,cap,gap,mode)
 on conflict(network,account_key,local_day) do update set capacity=excluded.capacity,
 min_interval_seconds=excluded.min_interval_seconds,window_mode=excluded.window_mode
 where vi_ops.quota.tz=excluded.tz;
 if not found then raise exception 'quota_timezone_change' using errcode='22023';end if;
 if mode='rolling_24h' or policy.account_key is not null then
 insert into vi_ops.quota_policy(network,account_key,tz,window_mode,capacity,min_interval_seconds)
 values(p_network,p_account,z,mode,cap,gap) on conflict(network,account_key) do update set
 window_mode=excluded.window_mode,capacity=excluded.capacity,min_interval_seconds=excluded.min_interval_seconds,updated_at=clock_timestamp();
 end if;
end$$;

-- Reserve a ledger claim without publishing. For an active rolling policy only, materialize
-- the exact current day's ledger row if absent; no new quota is inferred for other accounts.
-- The account lock and one timestamp keep cap/cooldown checks consistent across midnight.
create function vi_ops.claim_quota(p_target text,p_network text,p_account text,p_tz text,p_actor uuid,p_slot_start timestamptz,p_slot_end timestamptz)
returns timestamptz language plpgsql set search_path='' as $$
declare policy vi_ops.quota_policy%rowtype;q vi_ops.quota%rowtype;stamp timestamptz; local_date date;
 cap integer; gap integer; mode text:='calendar_day'; used bigint;
begin
 perform vi_ops.lock_quota_account(p_network,p_account);
 stamp:=clock_timestamp();
 if stamp<p_slot_start or stamp>=p_slot_end then raise exception 'not_reservable_reconcile' using errcode='22023';end if;
 local_date:=(stamp at time zone p_tz)::date;
 select * into policy from vi_ops.quota_policy p where p.network=p_network and p.account_key=p_account;
 if policy.window_mode='rolling_24h' then
  if policy.tz is distinct from p_tz then raise exception 'quota_timezone_change' using errcode='22023';end if;
  mode:=policy.window_mode;cap:=policy.capacity;gap:=policy.min_interval_seconds;
  insert into vi_ops.quota(network,account_key,tz,local_day,capacity,min_interval_seconds,window_mode)
   values(p_network,p_account,p_tz,local_date,cap,gap,mode)
   on conflict(network,account_key,local_day) do nothing;
 end if;
 select * into q from vi_ops.quota v where v.network=p_network and v.account_key=p_account and v.local_day=local_date for update;
 if q.account_key is null or q.tz is distinct from p_tz then raise exception 'quota_unavailable' using errcode='22023';end if;
 if mode='calendar_day' then
  -- An orphaned rolling ledger must not silently grant a fresh civil-day capacity.
  if q.window_mode<>'calendar_day' then raise exception 'rolling_policy_required' using errcode='22023';end if;
  cap:=q.capacity;gap:=q.min_interval_seconds;
 end if;
 select count(*) into used from vi_ops.claim c where c.network=p_network and c.account_key=p_account
 and case when mode='rolling_24h' then c.claimed_at>=stamp-interval '24 hours' else c.local_day=local_date end;
 -- Cooldown always spans midnight (regardless of quota mode). Count uncertain attempts too.
 if cap is null or used>=cap or exists(select 1 from vi_ops.claim c where c.network=p_network and c.account_key=p_account
 and c.claimed_at>stamp-make_interval(secs=>gap)) then raise exception 'quota_unavailable' using errcode='22023';end if;
 insert into vi_ops.claim(destination_key,network,account_key,local_day,actor,claimed_at)
 values(p_target,p_network,p_account,local_date,p_actor,stamp);
 return stamp;
end$$;

-- Current rolling view includes a policy's current day, even before the first claim materializes
-- its ledger. Historical ledger entries are explicitly day-based, never a recreated rolling count.
create function vi_ops.quota_snapshot() returns jsonb language sql stable set search_path='' as $$
 with recent as (
 select q.network,q.account_key,q.tz,q.local_day,q.capacity,q.min_interval_seconds,q.window_mode,false rolling_policy
 from vi_ops.quota q where not exists(select 1 from vi_ops.quota_policy p where p.network=q.network and p.account_key=q.account_key
  and p.window_mode='rolling_24h' and q.local_day=(now() at time zone p.tz)::date)
 union all select p.network,p.account_key,p.tz,(now() at time zone p.tz)::date,p.capacity,p.min_interval_seconds,p.window_mode,true
 from vi_ops.quota_policy p where p.window_mode='rolling_24h'
 ), bounded as (select * from recent order by rolling_policy desc,local_day desc,network,account_key limit 50)
 select coalesce(jsonb_agg(to_jsonb(v)||jsonb_build_object(
  'reserved',(select count(*) from vi_ops.claim c where c.network=v.network and c.account_key=v.account_key
   and case when v.rolling_policy then c.claimed_at>=now()-interval '24 hours' else c.local_day=v.local_day end),
  'usage_basis',case when v.rolling_policy then 'rolling_24h' else 'calendar_day' end,
  'window_seconds',case when v.rolling_policy then 86400 else null end)), '[]'::jsonb) from bounded v
$$;
revoke all on function vi_ops.route_resource(text,text),vi_ops.require_free_resource(text,uuid,text,text),
 vi_ops.lock_quota_account(text,text),vi_ops.configure_quota(text,text,jsonb),
 vi_ops.claim_quota(text,text,text,text,uuid,timestamptz,timestamptz),vi_ops.quota_snapshot()
 from public,anon,authenticated,service_role;

create or replace function public.vi_ops_command(p_action text,p_target text,p_expected bigint,p_payload jsonb,p_operation uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare w vi_ops.work%rowtype;r vi_ops.route%rowtype;d vi_ops.destinations%rowtype;
 old vi_ops.event%rowtype; req jsonb; result jsonb; is_admin boolean:=vi_ops.admin();
 u uuid; new_status text; tz text; claimed_stamp timestamptz; action_text text;
begin
 perform vi_ops.require_write();
 if p_operation is null or p_target is null or length(p_target)>600 or p_payload is null or jsonb_typeof(p_payload)<>'object' or pg_column_size(p_payload)>32000
 then raise exception 'invalid_command' using errcode='22023';end if;
 req:=jsonb_build_object('action',p_action,'target',p_target,'expected',p_expected,'payload',p_payload);
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text||p_operation::text,92));
 select * into old from vi_ops.event where actor=auth.uid() and operation=p_operation;
 if found then
 if old.request<>req then raise exception 'replay_conflict' using errcode='23505';end if;
 -- Replay returns no sensitive data, and never repeats the mutation.
 return jsonb_build_object('ok',true,'repeated',true);
 end if;
 if p_action='daily_summary' then
 if not (is_admin or vi_ops.module_allowed(auth.uid(),'governance',null)) then raise exception 'denied' using errcode='42501';end if;
 if p_target !~ '^\d{4}-\d{2}-\d{2}$' or p_target::date>(now() at time zone 'America/Sao_Paulo')::date then raise exception 'invalid_day' using errcode='22023';end if;
 if nullif(p_payload->>'reference','') is null then raise exception 'evidence_required' using errcode='22023';end if;
 insert into vi_ops.notification values('daily-summary:'||p_target,null,'summary','vinicius',auth.uid(),null,clock_timestamp());
 elsif p_action='grant' then
 if not is_admin then raise exception 'denied' using errcode='42501';end if;
 if p_payload->>'module' not in ('articles','distribution','production','formation','products','reports','governance') then raise exception 'module' using errcode='22023';end if;
 if p_payload->>'enabled'='true' then insert into vi_ops.grants values(p_target::uuid,p_payload->>'module') on conflict do nothing;
 else delete from vi_ops.grants where user_id=p_target::uuid and module=p_payload->>'module';end if;
 elsif p_action='create_work' then
 if not is_admin then raise exception 'denied' using errcode='42501';end if;
 u:=(p_payload->>'owner_id')::uuid;
 if not vi_ops.module_allowed(u,p_payload->>'module',nullif(p_payload->>'locale','')) or ((p_payload->>'private')::boolean is true and u<>auth.uid()) then raise exception 'owner_scope' using errcode='42501';end if;
 if p_payload->>'parent_key' is not null and not exists(select 1 from vi_ops.work p where p.work_key=p_payload->>'parent_key' and (not p.private or p.owner_id=u)) then raise exception 'parent_scope' using errcode='42501';end if;
 insert into vi_ops.work(work_key,parent_key,module,title,objective,owner_id,locale,priority,phase,due_at,progress_done,progress_total,criterion,next_action,origin_ref,private,status,evidence,reason)
 values(p_target,nullif(p_payload->>'parent_key',''),p_payload->>'module',p_payload->>'title',p_payload->>'objective',u,nullif(p_payload->>'locale',''),coalesce((p_payload->>'priority')::int,2),p_payload->>'phase',(p_payload->>'due_at')::timestamptz,(p_payload->>'progress_done')::int,(p_payload->>'progress_total')::int,p_payload->>'criterion',p_payload->>'next_action',p_payload->>'origin_ref',coalesce((p_payload->>'private')::boolean,false),coalesce(p_payload->>'status','planned'),p_payload->>'evidence',p_payload->>'reason');
 elsif p_action in ('update_work','dependency','media','metric','notify','decision','resolve_decision') then
 select * into w from vi_ops.work where work_key=p_target for update;
 if not found or not vi_ops.visible(w) then raise exception 'denied' using errcode='42501';end if;
 if w.version is distinct from p_expected then raise exception 'stale_version' using errcode='40001';end if;
 if p_action='update_work' then
 if not is_admin and (p_payload?'owner_id' or p_payload?'priority' or p_payload?'due_at') then raise exception 'direction_assignment_required' using errcode='42501';end if;
 if p_payload?'owner_id' then
 u:=(p_payload->>'owner_id')::uuid;
 if u is null or not vi_ops.module_allowed(u,w.module,w.locale) or (w.private and u<>auth.uid()) or (w.parent_key is not null and not exists(select 1 from vi_ops.work p where p.work_key=w.parent_key and (not p.private or p.owner_id=u))) then raise exception 'owner_scope' using errcode='42501';end if;
 end if;
 if p_payload?'due_at' and p_payload->>'due_at' is not null and p_payload->>'due_at' !~ '(Z|[+-][0-9]{2}:[0-9]{2})$' then raise exception 'explicit_timezone_required' using errcode='22023';end if;
 new_status:=coalesce(p_payload->>'status',w.status);
 if not is_admin and new_status in ('done','canceled') then raise exception 'direction_review_required' using errcode='42501';end if;
 if w.status='decision' and new_status<>'decision' and exists(select 1 from vi_ops.decision x where x.work_key=p_target and resolved_at is null) then raise exception 'decision_unresolved' using errcode='22023';end if;
 if w.status in ('done','canceled') and (not is_admin or nullif(p_payload->>'reason','') is null) then raise exception 'reopen_reason_required' using errcode='22023';end if;
 if new_status in ('active','done') and exists(select 1 from vi_ops.dependencies e join vi_ops.work x on x.work_key=e.requires_key where e.work_key=w.work_key and x.status<>'done') then raise exception 'dependency_pending' using errcode='22023';end if;
 update vi_ops.work set status=new_status,owner_id=case when p_payload?'owner_id' then u else owner_id end,
 priority=case when p_payload?'priority' then (p_payload->>'priority')::int else priority end,
 due_at=case when p_payload?'due_at' then (p_payload->>'due_at')::timestamptz else due_at end,
 phase=coalesce(p_payload->>'phase',phase),next_action=coalesce(p_payload->>'next_action',next_action),
 reason=case when p_payload?'reason' then nullif(p_payload->>'reason','') else reason end,
 evidence=case when p_payload?'evidence' then nullif(p_payload->>'evidence','') else evidence end,
 progress_done=case when p_payload?'progress_done' then (p_payload->>'progress_done')::int else progress_done end,
 progress_total=case when p_payload?'progress_total' then (p_payload->>'progress_total')::int else progress_total end
 where work_key=p_target;
 elsif p_action='decision' then
 if w.private and not is_admin then raise exception 'denied' using errcode='42501';end if;
 insert into vi_ops.decision(work_key,impact,risk,options,recommendation) values(p_target,p_payload->>'impact',p_payload->>'risk',p_payload->>'options',p_payload->>'recommendation');
 update vi_ops.work set status='decision' where work_key=p_target;
 elsif p_action='resolve_decision' then
 if not is_admin then raise exception 'denied' using errcode='42501';end if;
 update vi_ops.decision set resolution=p_payload->>'resolution',resolved_by=auth.uid(),resolved_at=clock_timestamp() where work_key=p_target and resolved_at is null;
 if not found or nullif(p_payload->>'resolution','') is null then raise exception 'decision_unavailable' using errcode='22023';end if;
 update vi_ops.work set status='active',next_action=p_payload->>'next_action' where work_key=p_target;
 elsif p_action='dependency' then
 if not is_admin then raise exception 'denied' using errcode='42501';end if;
 perform pg_advisory_xact_lock(93552);
 if p_payload->>'requires_key'=p_target or exists(with recursive chain(k) as (select p_payload->>'requires_key' union select e.requires_key from vi_ops.dependencies e join chain c on e.work_key=c.k) select 1 from chain where k=p_target) then raise exception 'dependency_cycle' using errcode='22023';end if;
 insert into vi_ops.dependencies values(p_target,p_payload->>'requires_key') on conflict do nothing;
 elsif p_action='media' then
 if not is_admin and (w.module not in ('articles','production','distribution') or p_payload->>'kind' not in ('derivative','temporary')) then raise exception 'denied' using errcode='42501';end if;
 if p_payload->>'kind'='temporary' and (p_payload->>'expires_at' is null or (p_payload->>'expires_at')::timestamptz<=clock_timestamp()) then raise exception 'temporary_media_expiry_required' using errcode='22023';end if;
 insert into vi_ops.media(media_key,work_key,sha256,version,reference,kind,locale,format,bytes,duration_ms,license,qa,expires_at)
 values(p_payload->>'media_key',p_target,p_payload->>'sha256',p_payload->>'version',p_payload->>'reference',p_payload->>'kind',w.locale,p_payload->>'format',(p_payload->>'bytes')::bigint,(p_payload->>'duration_ms')::bigint,p_payload->>'license',case when is_admin then p_payload->>'qa' else 'pending' end,(p_payload->>'expires_at')::timestamptz);
 elsif p_action='metric' then
 if not is_admin then raise exception 'denied' using errcode='42501';end if;
 insert into vi_ops.metric values(p_target,p_payload->>'metric_key',p_payload->>'source',(p_payload->>'period_start')::timestamptz,(p_payload->>'period_end')::timestamptz,(p_payload->>'value')::numeric,p_payload->>'unit',p_payload->>'evidence');
 elsif p_action='notify' then
 if w.private or (p_payload->>'audience'='vinicius' and not is_admin) then raise exception 'denied' using errcode='42501';end if;
 -- One key per work and event version; duplicate attempts fail rather than send twice.
 insert into vi_ops.notification values(jsonb_build_array(p_target,w.version,p_payload->>'kind')::text,p_target,p_payload->>'kind',p_payload->>'audience',auth.uid(),p_payload->>'permalink',clock_timestamp());
 end if;
 update vi_ops.work set version=version+1,updated_at=clock_timestamp() where work_key=p_target and p_action<>'notify';
 elsif p_action in ('route','reserve','transfer','accept_transfer','incident','quota','approve_route','revise_route','reconcile','routine') then
 -- Canonical destination key shared by both source models. Never use a free-text task key for publishing.
 perform pg_advisory_xact_lock(hashtextextended(p_target,16));
 select * into d from vi_ops.destinations where destination_key=p_target;
 if not found or not vi_ops.dest_allowed(d,auth.uid()) then raise exception 'denied' using errcode='42501';end if;
 select * into r from vi_ops.route where destination_key=p_target for update;
 if p_action='routine' then
 if not is_admin or d.account_key is null or d.visibility<>'public' or d.conflict then raise exception 'denied' using errcode='42501';end if;
 u:=(p_payload->>'owner_id')::uuid;tz:=p_payload->>'tz';
 if not vi_ops.dest_allowed(d,u) or not exists(select 1 from pg_catalog.pg_timezone_names where name=tz and (name='UTC' or name like '%/%')) then raise exception 'routine_scope_or_timezone' using errcode='42501';end if;
 insert into vi_ops.routine(routine_key,example_destination,owner_id,title,tz,local_time,weekdays,duration_minutes,prep_hours,environment,source_ref,enabled)
 values(p_payload->>'routine_key',p_target,u,p_payload->>'title',tz,(p_payload->>'local_time')::time,array(select value::int from jsonb_array_elements_text(p_payload->'weekdays')), (p_payload->>'duration_minutes')::int,(p_payload->>'prep_hours')::int,p_payload->>'environment',p_payload->>'source_ref',false);
 elsif p_action='quota' then
 if not is_admin or d.account_key is null then raise exception 'denied' using errcode='42501';end if;
 perform vi_ops.configure_quota(d.network,d.account_key,p_payload);
 elsif p_action='route' then
 if not is_admin or r.destination_key is not null or d.account_key is null or d.conflict or d.visibility<>'public' or d.status not in ('draft','planned','ready','held','failed','scheduled') then raise exception 'invalid_route' using errcode='22023';end if;
 u:=(p_payload->>'owner_id')::uuid; tz:=p_payload->>'tz';
 if not vi_ops.dest_allowed(d,u) or not exists(select 1 from pg_catalog.pg_timezone_names where name=tz and (name='UTC' or name like '%/%')) then raise exception 'owner_or_timezone' using errcode='42501';end if;
 insert into vi_ops.route(destination_key,owner_id,slot_start,slot_end,tz,next_action,revision_sha,environment)
 values(p_target,u,(p_payload->>'slot_start')::timestamptz,(p_payload->>'slot_end')::timestamptz,tz,p_payload->>'next_action',p_payload->>'revision_sha',coalesce(p_payload->>'environment','manual'));
 else
 if r.destination_key is null or r.version is distinct from p_expected then raise exception 'stale_route' using errcode='40001';end if;
 if p_action='accept_transfer' then
 if r.transfer_to is distinct from auth.uid() or r.reserved_by is not null or d.status not in ('ready','planned','draft','held','failed') or d.conflict then raise exception 'transfer_not_eligible' using errcode='42501';end if;
 update vi_ops.route set owner_id=auth.uid(),transfer_to=null,transfer_reason=null where destination_key=p_target;
 else
 if not (is_admin or r.owner_id=auth.uid()) then raise exception 'denied' using errcode='42501';end if;
 if p_action='approve_route' then
 if not is_admin or r.revision_sha is null or d.conflict or d.approval<>'yes' or d.status<>'ready' or (d.sha is not null and d.sha<>r.revision_sha) then raise exception 'invalid_approval' using errcode='22023';end if;
 insert into vi_ops.approval(destination_key,revision_sha,actor,rationale) values(p_target,r.revision_sha,auth.uid(),p_payload->>'rationale');
 elsif p_action='revise_route' then
 if not is_admin or r.reserved_by is not null or r.transfer_to is not null or d.conflict or d.status not in ('draft','planned','ready','held','failed') then raise exception 'route_revision_denied' using errcode='22023';end if;
 update vi_ops.route set revision_sha=p_payload->>'revision_sha',slot_start=(p_payload->>'slot_start')::timestamptz,slot_end=(p_payload->>'slot_end')::timestamptz,next_action=p_payload->>'next_action' where destination_key=p_target;
 -- Existing approved revision remains historical; only matching current SHA is eligible.
 elsif p_action='reconcile' then
 if not is_admin or r.reserved_by is null or d.conflict or d.status not in ('confirmed','failed') or d.evidence_kind not in ('native_ui','provider_read') or
 d.stamp<=(select max(c.claimed_at) from vi_ops.claim c where c.destination_key=p_target) or nullif(p_payload->>'evidence','') is null then raise exception 'native_reconciliation_required' using errcode='22023';end if;
 update vi_ops.route set reserved_by=null,reserved_until=null,released_at=clock_timestamp(),reason=null,next_action=p_payload->>'next_action' where destination_key=p_target;
 elsif p_action='reserve' then
 if r.owner_id<>auth.uid() or r.reserved_by is not null or r.transfer_to is not null or r.reason is not null or d.status<>'ready' or d.conflict or d.approval<>'yes'
 or r.revision_sha is null or not exists(select 1 from vi_ops.approval a where a.destination_key=p_target and a.revision_sha=r.revision_sha) or (d.sha is not null and d.sha<>r.revision_sha) or now()<r.slot_start or now()>=r.slot_end then raise exception 'not_reservable_reconcile' using errcode='22023';end if;
 -- Keep actor and shared-resource constraints even for unresolved expired leases.
 perform vi_ops.require_free_resource(p_target,r.owner_id,d.network,r.environment);
 claimed_stamp:=vi_ops.claim_quota(p_target,d.network,d.account_key,r.tz,auth.uid(),r.slot_start,r.slot_end);
 update vi_ops.route set reserved_by=auth.uid(),reserved_until=least(r.slot_end,claimed_stamp+interval '10 minutes') where destination_key=p_target;
 elsif p_action='transfer' then
 u:=(p_payload->>'to')::uuid;
 if r.reserved_by is not null or r.transfer_to is not null or not vi_ops.dest_allowed(d,u) or d.conflict or d.status not in ('ready','planned','draft','held','failed') then raise exception 'transfer_not_eligible' using errcode='22023';end if;
 update vi_ops.route set transfer_to=u,transfer_reason=p_payload->>'reason' where destination_key=p_target;
 elsif p_action='incident' then
 update vi_ops.route set reason=p_payload->>'reason',next_action=p_payload->>'next_action',due_at=(p_payload->>'due_at')::timestamptz where destination_key=p_target;
 end if;
 end if;
 update vi_ops.route set version=version+1,updated_at=clock_timestamp() where destination_key=p_target;
 end if;
 else raise exception 'unknown_action' using errcode='22023';end if;
 result:=jsonb_build_object('ok',true,'repeated',false);
 insert into vi_ops.event(actor,operation,action,target,request,result) values(auth.uid(),p_operation,p_action,p_target,req,result);
 return result;
end$$;

create function public.vi_ops_snapshot_v2(p_module text default null,p_locale text default null,p_status text default null,p_search text default null,p_page int default 1,p_from timestamptz default null,p_to timestamptz default null,p_owner uuid default null,p_network text default null,p_format text default null,p_dest_status text default null,p_view text default 'all')
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;is_admin boolean:=vi_ops.admin();
begin
 if auth.uid() is null or not (is_admin or exists(select 1 from vi_ops.grants g where g.user_id=auth.uid() and vi_ops.module_allowed(auth.uid(),g.module,null)))
 then raise exception 'ops_access_denied' using errcode='42501';end if;
 if p_page is null or p_page not between 1 and 10000 or length(coalesce(p_search,''))>100 or p_view is null or p_view not in ('all','work','distribution','recovery','calendar','production','decisions','metrics','settings') then raise exception 'invalid_filter' using errcode='22023';end if;
 with work_all as materialized (select w.* from vi_ops.work w where vi_ops.visible(w)
 and (p_module is null or w.module=p_module) and (p_locale is null or w.locale=p_locale)
 and (p_status is null or w.status=p_status) and (p_owner is null or w.owner_id=p_owner)
 and (p_from is null or w.due_at>=p_from) and (p_to is null or w.due_at<p_to)
 and (p_search is null or w.title ilike '%'||p_search||'%' or w.work_key ilike '%'||p_search||'%')),
 dest_all as materialized (select d.*,r.owner_id,r.slot_start,r.slot_end,r.tz route_tz,r.environment,vi_ops.route_resource(d.network,r.environment) resource_key,r.updated_at route_updated_at,r.released_at,r.next_action,r.reason route_reason,r.due_at,r.reserved_by,r.reserved_until,r.transfer_to,r.version route_version,r.revision_sha, exists(select 1 from vi_ops.approval a where a.destination_key=d.destination_key and a.revision_sha=r.revision_sha) approved_revision
 from vi_ops.destinations d left join vi_ops.route r using(destination_key)
 where vi_ops.dest_allowed(d,auth.uid()) and (is_admin or r.owner_id=auth.uid() or r.transfer_to=auth.uid())
 and (p_network is null or d.network=p_network) and (p_format is null or d.format=p_format) and (p_dest_status is null or d.status=p_dest_status)
 and (p_locale is null or d.locale=p_locale) and (p_owner is null or r.owner_id=p_owner)
 and (p_from is null or coalesce(r.slot_start,d.slot_at)>=p_from) and (p_to is null or coalesce(r.slot_start,d.slot_at)<p_to)
 and (p_search is null or d.title ilike '%'||p_search||'%' or d.edition_key ilike '%'||p_search||'%')),
 work as materialized (select * from work_all w where p_view in ('all','work','metrics') or
 (p_view='production' and w.module in ('articles','production','formation','products','reports')) or
 (p_view='calendar' and w.due_at is not null and w.status not in ('done','canceled','paused')) or
 (p_view='decisions' and w.status='decision')),
 dest as materialized (select * from dest_all d where p_view in ('all','distribution') or
 (p_view='calendar' and coalesce(d.slot_start,d.slot_at) is not null) or
 (p_view='recovery' and (d.conflict or d.status in ('held','failed','uncertain','expired') or
  (d.reserved_until<now() and d.status in ('ready','reserved','accepted')) or
  (d.slot_end<now() and d.status in ('draft','planned','ready','reserved')) or d.route_reason is not null)))
 select jsonb_build_object('admin',is_admin,'actor',auth.uid(),'write_enabled',(select writes_enabled from vi_ops.gate where singleton),'checked_at',now(),
 'last_recorded_at',greatest((select max(updated_at) from work_all),(select max(greatest(stamp,route_updated_at)) from dest_all)),
 'work_updated_at',(select max(updated_at) from work_all),'destination_updated_at',(select max(greatest(stamp,route_updated_at)) from dest_all),
 'pagination',jsonb_build_object('work_total',(select count(*) from work),'destination_total',(select count(*) from dest)),
 'view',p_view,
 'counts',(select jsonb_build_object('total',count(*),'done',count(*) filter(where status='done'),'active',count(*) filter(where status in ('active','review')),'pending',count(*) filter(where status in ('planned','proposal','blocked')),'decisions',count(*) filter(where status='decision')) from work_all),
 'distribution',(select jsonb_build_object('total',count(*),'planned',count(*) filter(where status not in ('not_planned','nd','canceled')),'confirmed',count(*) filter(where status='confirmed' and (receipt_id is not null or permalink is not null)),'unverified',count(*) filter(where status in ('accepted','receipt_recorded','uncertain')),'recovery',count(*) filter(where status in ('held','failed','uncertain','expired') or (reserved_until<now() and status in ('ready','reserved','accepted')) or (slot_end<now() and status in ('draft','planned','ready','reserved')) or route_reason is not null)) from dest_all),
 'performance',(select jsonb_build_object(
 'prepare_p50',percentile_cont(0.5) within group(order by (o.record->>'prepare_seconds')::numeric),
 'prepare_samples',count((o.record->>'prepare_seconds')::numeric),
 'prepare_p90',case when count((o.record->>'prepare_seconds')::numeric)>=5 then percentile_cont(0.9) within group(order by (o.record->>'prepare_seconds')::numeric) end,
 'reserve_p50',percentile_cont(0.5) within group(order by (o.record->>'reserve_seconds')::numeric),
 'reserve_samples',count((o.record->>'reserve_seconds')::numeric),
 'reserve_p90',case when count((o.record->>'reserve_seconds')::numeric)>=5 then percentile_cont(0.9) within group(order by (o.record->>'reserve_seconds')::numeric) end,
 'send_p50',percentile_cont(0.5) within group(order by (o.record->>'send_seconds')::numeric),
 'send_samples',count((o.record->>'send_seconds')::numeric),
 'send_p90',case when count((o.record->>'send_seconds')::numeric)>=5 then percentile_cont(0.9) within group(order by (o.record->>'send_seconds')::numeric) end,
 'receipt_p50',percentile_cont(0.5) within group(order by (o.record->>'receipt_seconds')::numeric),
 'receipt_samples',count((o.record->>'receipt_seconds')::numeric),
 'receipt_p90',case when count((o.record->>'receipt_seconds')::numeric)>=5 then percentile_cont(0.9) within group(order by (o.record->>'receipt_seconds')::numeric) end)
 from dest_all d join public.vi_distribution_current o on d.destination_key=o.identity_key where d.status='confirmed'),
 'work',coalesce((select jsonb_agg(to_jsonb(q)) from (select w.*,
 (select coalesce(jsonb_agg(jsonb_build_object('key',d.requires_key,'state',r.status)),'[]') from vi_ops.dependencies d join vi_ops.work r on r.work_key=d.requires_key where d.work_key=w.work_key and vi_ops.visible(r)) dependencies,
 (select coalesce(jsonb_agg(jsonb_build_object('action',e.action,'actor',e.actor,'at',e.happened_at) order by e.happened_at desc),'[]') from (select * from vi_ops.event where target=w.work_key order by happened_at desc limit 15)e) history,
 (select to_jsonb(x) from vi_ops.decision x where x.work_key=w.work_key) decision,
 (select coalesce(jsonb_agg(to_jsonb(m)),'[]') from vi_ops.media m where m.work_key=w.work_key and (is_admin or m.kind in ('derivative','temporary'))) media
 from work w order by priority,due_at nulls last,work_key limit 50 offset (p_page-1)*50)q),'[]'),
 'destinations',coalesce((select jsonb_agg(to_jsonb(q)) from (select * from dest order by coalesce(slot_start,slot_at) desc nulls last,destination_key limit 100 offset (p_page-1)*100)q),'[]'),
 'metrics',coalesce((select jsonb_agg(to_jsonb(q)) from (select m.* from vi_ops.metric m join work_all w using(work_key) order by period_end desc limit 100)q),'[]'),
 'notifications',case when is_admin then coalesce((select jsonb_agg(to_jsonb(q)) from (select * from vi_ops.notification n where n.work_key is null or exists(select 1 from work_all w where w.work_key=n.work_key and not w.private) order by recorded_at desc limit 50)q),'[]') else '[]'::jsonb end,
 'owners',coalesce((select jsonb_agg(jsonb_build_object('id',a.user_id,'label',a.label)) from public.vi_editorial_agents a where a.enabled and (is_admin or exists(select 1 from public.vi_editorial_scopes mine join public.vi_editorial_scopes theirs using(network,account_key,locale,operation) where mine.user_id=auth.uid() and theirs.user_id=a.user_id and mine.operation='receipt' and vi_ops.module_allowed(a.user_id,'distribution',mine.locale)))),'[]'),
 'grants',case when is_admin then coalesce((select jsonb_agg(to_jsonb(g)) from vi_ops.grants g),'[]') else '[]'::jsonb end,
 'routines',coalesce((select jsonb_agg(to_jsonb(q)) from (select r.* from vi_ops.routine r join vi_ops.destinations d on d.destination_key=r.example_destination where vi_ops.dest_allowed(d,auth.uid()) and (is_admin or r.owner_id=auth.uid()) order by r.local_time,r.routine_key limit 100)q),'[]'),
 'quota',case when is_admin then vi_ops.quota_snapshot() else '[]'::jsonb end)
 into result;
 return result;
end$$;
create or replace function public.vi_ops_snapshot(p_module text default null,p_locale text default null,p_status text default null,p_search text default null,p_page int default 1,p_from timestamptz default null,p_to timestamptz default null,p_owner uuid default null,p_network text default null,p_format text default null,p_dest_status text default null)
returns jsonb language sql stable security definer set search_path='' as $$
 select public.vi_ops_snapshot_v2(p_module,p_locale,p_status,p_search,p_page,p_from,p_to,p_owner,p_network,p_format,p_dest_status,'all')
$$;
-- Preserve established permissions on the two RPCs. No direct grant to new private schema/table/helpers.
-- Do not re-enable previously revoked legacy command privileges: CREATE OR REPLACE retains ACL.
revoke all on function public.vi_ops_snapshot_v2(text,text,text,text,int,timestamptz,timestamptz,uuid,text,text,text,text) from public,anon,authenticated,service_role;
grant execute on function public.vi_ops_snapshot_v2(text,text,text,text,int,timestamptz,timestamptz,uuid,text,text,text,text) to authenticated;
commit;
