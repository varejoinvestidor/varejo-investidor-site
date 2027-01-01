-- REVIEW ONLY. Add a read-only, versioned snapshot on the exact deployed v2 revision.
-- No table creation, data mutation, access expansion, publication or scheduler.
begin;
do $$begin
 -- Accept the two byte-exact reviewed source variants (LF and CRLF); do not strip arbitrary whitespace.
 if coalesce((select md5(prosrc) from pg_proc where oid=to_regprocedure('public.vi_ops_snapshot_v2(text,text,text,text,int,timestamptz,timestamptz,uuid,text,text,text,text)')),'') not in ('1dcf5465f1be43d20f2325879723295c','2f31df10f6e255cb2290bd17c4f659b0')
 then raise exception 'ops_v3_revision_mismatch' using errcode='55000';end if;
 if not exists(select 1 from vi_ops.gate where singleton and not writes_enabled) then
 raise exception 'ops_v3_requires_closed_gate' using errcode='55000';end if;
end$$;

create function public.vi_ops_snapshot_v3(p_module text default null,p_locale text default null,p_status text default null,p_search text default null,p_page int default 1,p_from timestamptz default null,p_to timestamptz default null,p_owner uuid default null,p_network text default null,p_format text default null,p_dest_status text default null,p_view text default 'all',p_focus text default 'all',p_work_key text default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;is_admin boolean:=vi_ops.admin();
begin
 if auth.uid() is null or not (is_admin or exists(select 1 from vi_ops.grants g where g.user_id=auth.uid() and vi_ops.module_allowed(auth.uid(),g.module,null)))
 then raise exception 'ops_access_denied' using errcode='42501';end if;
 if p_page is null or p_page not between 1 and 10000 or length(coalesce(p_search,''))>100 or p_view is null or p_view not in ('all','work','distribution','recovery','calendar','production','decisions','metrics','settings') or p_focus is null or p_focus not in ('all','open','today','overdue','stale','no_evidence','done','paused')
 or (p_work_key is not null and p_work_key !~ '^[a-z0-9][a-z0-9_.:-]{0,119}$')
 then raise exception 'invalid_filter' using errcode='22023';end if;
 with work_all as materialized (select w.* from vi_ops.work w where vi_ops.visible(w)
 and (p_module is null or w.module=p_module) and (p_locale is null or w.locale=p_locale)
 and (p_status is null or w.status=p_status) and (p_owner is null or w.owner_id=p_owner)
 and (p_from is null or w.due_at>=p_from) and (p_to is null or w.due_at<p_to)
 and (p_search is null or w.title ilike '%'||p_search||'%' or w.work_key ilike '%'||p_search||'%')),
 dest_base as materialized (select d.*,r.owner_id,r.slot_start,r.slot_end,r.tz route_tz,r.environment,vi_ops.route_resource(d.network,r.environment) resource_key,r.updated_at route_updated_at,r.released_at,r.next_action,r.reason route_reason,r.due_at,r.reserved_by,r.reserved_until,r.transfer_to,r.version route_version,r.revision_sha, exists(select 1 from vi_ops.approval a where a.destination_key=d.destination_key and a.revision_sha=r.revision_sha) approved_revision
 from vi_ops.destinations d left join vi_ops.route r using(destination_key)
 where vi_ops.dest_allowed(d,auth.uid()) and (is_admin or r.owner_id=auth.uid() or r.transfer_to=auth.uid())
 and (p_network is null or d.network=p_network) and (p_format is null or d.format=p_format)
 and (p_locale is null or d.locale=p_locale) and (p_owner is null or r.owner_id=p_owner)
 and (p_from is null or coalesce(r.slot_start,d.slot_at)>=p_from) and (p_to is null or coalesce(r.slot_start,d.slot_at)<p_to)
 and (p_search is null or d.title ilike '%'||p_search||'%' or d.edition_key ilike '%'||p_search||'%')),
 dest_all as materialized (
 select b.*,case when b.conflict or (b.reserved_until<now() and b.status in ('ready','reserved','accepted')) then 'uncertain'
 when b.status='ready' and b.reserved_by is not null then 'reserved' else b.status end effective_status
 from dest_base b),dest_filtered as materialized (
 select * from dest_all where p_dest_status is null or effective_status=p_dest_status),
 work_flags as materialized (
 select w.*,w.status not in ('done','paused','canceled') is_open,
 (w.due_at at time zone 'America/Sao_Paulo')::date=(now() at time zone 'America/Sao_Paulo')::date due_today,
 w.due_at<now() overdue,w.updated_at<=now()-interval '48 hours' stale
 from work_all w),
 work as materialized (select * from work_flags w where
 (p_view<>'work' or p_work_key is null or w.work_key=p_work_key) and
 (p_view<>'work' or p_focus='all' or p_focus='open' and w.is_open or p_focus='today' and w.is_open and w.due_today
 or p_focus='overdue' and w.is_open and w.overdue or p_focus='stale' and w.is_open and w.stale
 or p_focus='no_evidence' and w.is_open and nullif(btrim(w.evidence),'') is null
 or p_focus='done' and w.status='done' or p_focus='paused' and w.status in ('paused','canceled'))
 and (p_view in ('all','work','metrics') or
 (p_view='production' and w.module in ('articles','production','formation','products','reports')) or
 (p_view='calendar' and w.due_at is not null and w.status not in ('done','canceled','paused')) or
 (p_view='decisions' and w.status='decision'))),
 dest as materialized (select * from dest_filtered d where p_view in ('all','distribution') or
 (p_view='calendar' and coalesce(d.slot_start,d.slot_at) is not null) or
 (p_view='recovery' and (d.effective_status in ('held','failed','uncertain','expired') or
  (d.slot_end<now() and d.status in ('draft','planned','ready','reserved')) or d.route_reason is not null)))
 select jsonb_build_object('admin',is_admin,'actor',auth.uid(),'write_enabled',(select writes_enabled from vi_ops.gate where singleton),'checked_at',now(),
 'last_recorded_at',greatest((select max(updated_at) from work_all),(select max(greatest(stamp,route_updated_at)) from dest_filtered)),
 'work_updated_at',(select max(updated_at) from work_all),'destination_updated_at',(select max(greatest(stamp,route_updated_at)) from dest_filtered),
 'pagination',jsonb_build_object('work_total',(select count(*) from work),'destination_total',(select count(*) from dest)),
 'view',p_view,
 'counts',(select jsonb_build_object('total',count(*),'done',count(*) filter(where status='done'),'active',count(*) filter(where status in ('active','review')),'pending',count(*) filter(where status in ('planned','proposal','blocked')),'decisions',count(*) filter(where status='decision')) from work_all),
 'distribution',(select jsonb_build_object('total',count(*),'planned',count(*) filter(where status not in ('not_planned','nd','canceled')),'confirmed',count(*) filter(where effective_status='confirmed' and (receipt_id is not null or permalink is not null)),'unverified',count(*) filter(where effective_status in ('accepted','receipt_recorded','uncertain')),'recovery',count(*) filter(where effective_status in ('held','failed','uncertain','expired') or (slot_end<now() and status in ('draft','planned','ready','reserved')) or route_reason is not null)) from dest_filtered),
 'executive',(select jsonb_build_object('open',count(*) filter(where is_open),
 'today',count(*) filter(where is_open and due_today),'overdue',count(*) filter(where is_open and overdue),
 'stale',count(*) filter(where is_open and stale),'no_evidence',count(*) filter(where is_open and nullif(btrim(evidence),'') is null),
 'no_deadline',count(*) filter(where is_open and due_at is null),'done',count(*) filter(where status='done'),
 'paused',count(*) filter(where status in ('paused','canceled'))) from work_flags),
 'coordination',case when is_admin then (select jsonb_build_object(
 'planned',count(*) filter(where status not in ('not_planned','nd','canceled')),
 'routed',count(*) filter(where status not in ('not_planned','nd','canceled') and route_version is not null),
 'agent_grants',(select count(*) from vi_ops.grants),'agents_with_grants',(select count(distinct user_id) from vi_ops.grants))
 from dest_filtered) else null end,
 'readiness',coalesce((select jsonb_agg(to_jsonb(q) order by hours) from (
 select h.hours,count(d.destination_key) slots,
 count(d.destination_key) filter(where d.effective_status='ready' and d.approved_revision and not d.conflict
 and d.account_key is not null and d.owner_id is not null and d.slot_start is not null and d.slot_end is not null
 and d.slot_end>=now() and d.approval='yes' and d.revision_sha is not null
 and (d.sha is null or d.sha=d.revision_sha) and d.transfer_to is null and d.route_reason is null and (d.reason is null or d.reason='none')) ready
 from (values (0),(24)) h(hours) left join dest_filtered d on coalesce(d.slot_start,d.slot_at)>=now()+make_interval(hours=>h.hours)
 and coalesce(d.slot_start,d.slot_at)<now()+make_interval(hours=>h.hours+24)
 and d.effective_status not in ('canceled','not_planned','nd','confirmed') group by h.hours)q),'[]'),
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
 from dest_filtered d join public.vi_distribution_current o on d.destination_key=o.identity_key where d.effective_status='confirmed' and (d.receipt_id is not null or d.permalink is not null)),
 'work',coalesce((select jsonb_agg(to_jsonb(q)) from (select w.*,
 (select coalesce(jsonb_agg(jsonb_build_object('key',d.requires_key,'state',r.status)),'[]') from vi_ops.dependencies d join vi_ops.work r on r.work_key=d.requires_key where d.work_key=w.work_key and vi_ops.visible(r)) dependencies,
 (select coalesce(jsonb_agg(jsonb_build_object('action',e.action,'actor',e.actor,'at',e.happened_at) order by e.happened_at desc),'[]') from (select * from vi_ops.event where target=w.work_key order by happened_at desc limit 15)e) history,
 (select to_jsonb(x) from vi_ops.decision x where x.work_key=w.work_key) decision,
 (select coalesce(jsonb_agg(to_jsonb(m)),'[]') from vi_ops.media m where m.work_key=w.work_key and (is_admin or m.kind in ('derivative','temporary'))) media
 ,(select count(*) from vi_ops.work child where child.parent_key=w.work_key and vi_ops.visible(child)) subtasks_total
 from work w order by is_open desc,priority,overdue desc nulls last,due_at nulls last,work_key limit 50 offset (p_page-1)*50)q),'[]'),
 'destinations',coalesce((select jsonb_agg(to_jsonb(q)) from (select * from dest order by
 case when p_view='recovery' then case when effective_status='uncertain' then 0 else 1 end end,
 case when p_view='recovery' then coalesce(due_at,slot_end,slot_start,slot_at) end asc nulls last,
 case when p_view='calendar' and coalesce(slot_start,slot_at)>=now() then 0 when p_view='calendar' then 1 end,
 case when p_view='calendar' and coalesce(slot_start,slot_at)>=now() then coalesce(slot_start,slot_at) end asc nulls last,
 coalesce(slot_start,slot_at) desc nulls last,destination_key limit 100 offset (p_page-1)*100)q),'[]'),
 'metrics',coalesce((select jsonb_agg(to_jsonb(q)) from (select m.* from vi_ops.metric m join work_all w using(work_key) order by period_end desc limit 100)q),'[]'),
 'notifications',case when is_admin then coalesce((select jsonb_agg(to_jsonb(q)) from (select * from vi_ops.notification n where n.work_key is null or exists(select 1 from work_all w where w.work_key=n.work_key and not w.private) order by recorded_at desc limit 50)q),'[]') else '[]'::jsonb end,
 'owners',coalesce((select jsonb_agg(jsonb_build_object('id',a.user_id,'label',a.label)) from public.vi_editorial_agents a where a.enabled and (is_admin or exists(select 1 from public.vi_editorial_scopes mine join public.vi_editorial_scopes theirs using(network,account_key,locale,operation) where mine.user_id=auth.uid() and theirs.user_id=a.user_id and mine.operation='receipt' and vi_ops.module_allowed(a.user_id,'distribution',mine.locale)))),'[]'),
 'grants',case when is_admin then coalesce((select jsonb_agg(to_jsonb(g)) from vi_ops.grants g),'[]') else '[]'::jsonb end,
 'routines',coalesce((select jsonb_agg(to_jsonb(q)) from (select r.* from vi_ops.routine r join vi_ops.destinations d on d.destination_key=r.example_destination where vi_ops.dest_allowed(d,auth.uid()) and (is_admin or r.owner_id=auth.uid()) order by r.local_time,r.routine_key limit 100)q),'[]'),
 'quota',case when is_admin then vi_ops.quota_snapshot() else '[]'::jsonb end)
 into result;
 return result;
end$$;
revoke all on function public.vi_ops_snapshot_v3(text,text,text,text,int,timestamptz,timestamptz,uuid,text,text,text,text,text,text) from public,anon,authenticated,service_role;
grant execute on function public.vi_ops_snapshot_v3(text,text,text,text,int,timestamptz,timestamptz,uuid,text,text,text,text,text,text) to authenticated;
commit;
