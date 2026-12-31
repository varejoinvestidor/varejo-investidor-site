-- REVIEW ONLY. After the four 20261228 review scripts in their documented order.
-- No changes to existing destinations, article rows, receipts, credentials or publishers.
begin;
-- Fail closed if the reviewed dependency bodies have changed. Do not overwrite
-- a newer production access/QA function with this reviewed compatibility patch.
do $$begin
 if coalesce((select md5(prosrc) from pg_proc where oid=to_regprocedure('public.vi_editorial_allowed(text,text,text,text)')),'') <> '7e37c90211ba8c4604518b50b3102f4a'
 or coalesce((select md5(prosrc) from pg_proc where oid=to_regprocedure('public.vi_video_record_production(text,text,text,text,text,text,uuid)')),'') <> '4c7cefbcd2f237a2a452c7e650d10137'
 then raise exception 'operational_center_dependency_revision_mismatch' using errcode='55000';end if;
end$$;
create schema vi_ops;
revoke all on schema vi_ops from public, anon, authenticated, service_role;
create table vi_ops.gate (singleton boolean primary key default true check(singleton), writes_enabled boolean not null default false);
insert into vi_ops.gate values(true,false);
-- Permit explicit PUBLIC WhatsApp account scopes only, without creating grants.
-- The existing editorial gate plus the new disabled-by-default gate prevent
-- WhatsApp access during rollback, while the other networks remain unchanged.
alter table public.vi_editorial_scopes
 drop constraint vi_editorial_scopes_network_check,
 add constraint vi_editorial_scopes_network_check check(network in ('site','facebook','instagram','threads','youtube','x','binance','tiktok','linkedin','okx','whatsapp') and
 (network<>'whatsapp' or lower(account_key)<>'whatsapp-harpia-pt'));
create or replace function public.vi_editorial_allowed(p_operation text,p_network text,p_account text,p_locale text)
returns boolean language sql stable security definer set search_path='' as $$
 select coalesce((select enabled from public.vi_editorial_gate where singleton),false)
 and (p_network<>'whatsapp' or (lower(p_account)<>'whatsapp-harpia-pt' and coalesce((select writes_enabled from vi_ops.gate where singleton),false)))
 and exists(select 1 from public.vi_editorial_agents a join auth.users u on u.id=a.user_id
  join public.vi_editorial_scopes s on s.user_id=a.user_id
  where a.user_id=auth.uid() and a.enabled and u.email_confirmed_at is not null and lower(trim(u.email))=a.approved_email
  and not exists(select 1 from public.profiles p where p.id=a.user_id)
  and not exists(select 1 from public.affiliate_portal_accounts f where f.auth_user_id=a.user_id or f.email=a.approved_email)
  and s.operation=p_operation and s.network=p_network and s.account_key=p_account and s.locale=p_locale)
$$;
revoke all on function public.vi_editorial_allowed(text,text,text,text) from public,anon,authenticated,service_role;
create table vi_ops.grants (
 user_id uuid not null references public.vi_editorial_agents(user_id),
 module text not null check(module in ('articles','distribution','production','formation','products','reports','governance')),
 primary key(user_id,module)
);
create table vi_ops.work (
 work_key text primary key check(work_key ~ '^[a-z0-9][a-z0-9_.:-]{0,119}$'),
 parent_key text references vi_ops.work(work_key),
 module text not null check(module in ('articles','distribution','production','formation','products','reports','governance')),
 title text not null check(length(btrim(title)) between 1 and 250),
 objective text not null check(length(btrim(objective)) between 1 and 1500),
 owner_id uuid not null references auth.users(id),
 locale text check(locale in ('pt','en','es','fr','hi','ar','fa','tr','ja','de','it','ru','id','pl','tl','ko','vi','th','bn','zh','ur','he','uk','ms')),
 priority int not null default 2 check(priority between 0 and 3),
 status text not null default 'planned' check(status in ('proposal','planned','active','review','decision','blocked','done','paused','canceled')),
 phase text not null check(length(phase) between 1 and 120),
 due_at timestamptz,
 progress_done int check(progress_done>=0),
 progress_total int check(progress_total>0),
 criterion text not null check(length(criterion) between 1 and 1000),
 evidence text check(length(evidence) between 1 and 1000),
 reason text check(length(reason) between 1 and 1000),
 next_action text not null check(length(next_action) between 1 and 1000),
 origin_ref text not null check(length(origin_ref) between 1 and 400),
 private boolean not null default false,
 version bigint not null default 1,
 updated_at timestamptz not null default clock_timestamp(),
 check((progress_done is null)=(progress_total is null)),
 check(progress_done<=progress_total),
 check(status<>'done' or (evidence is not null and (progress_total is null or progress_done=progress_total))),
 check(status not in ('blocked','paused','canceled') or reason is not null),
 check(parent_key is distinct from work_key)
);
create index vi_ops_work_owner_idx on vi_ops.work(owner_id,status,due_at);
create index vi_ops_work_module_idx on vi_ops.work(module,locale,due_at);
create table vi_ops.dependencies (
 work_key text references vi_ops.work(work_key), requires_key text references vi_ops.work(work_key),
 primary key(work_key,requires_key), check(work_key<>requires_key)
);
create table vi_ops.event (
 id bigint generated always as identity primary key,
 actor uuid not null references auth.users(id),
 operation uuid not null, action text not null, target text not null,
 request jsonb not null, result jsonb not null,
 happened_at timestamptz not null default clock_timestamp(),
 unique(actor,operation)
);
create index vi_ops_event_target on vi_ops.event(target,happened_at desc);
-- Only coordination metadata. No copied receipt/status/media binary.
-- Canonical target uses the pre-existing observation identity; the same tuple is derived for video part one.
create table vi_ops.route (
 destination_key text primary key,
 owner_id uuid not null references auth.users(id),
 slot_start timestamptz not null, slot_end timestamptz not null,
 tz text not null,
 environment text not null default 'manual' check(environment in ('own_cloud','tela2','muse','manual')),
 next_action text not null check(length(next_action) between 1 and 1000),
 reason text check(reason in ('technical','media','source','credential','quota','dependency','approval','uncertain','window','other')),
 due_at timestamptz,
 revision_sha text check(revision_sha ~ '^[a-f0-9]{64}$'),
 reserved_by uuid references auth.users(id), reserved_until timestamptz,
 transfer_to uuid references auth.users(id),
 transfer_reason text check(length(transfer_reason) between 1 and 500),
 version bigint not null default 1,
 updated_at timestamptz not null default clock_timestamp(),
 check(slot_end>slot_start),
 check((reserved_by is null)=(reserved_until is null)),
 check((transfer_to is null)=(transfer_reason is null)),
 check(reserved_by is null or reserved_by=owner_id),
 check(transfer_to is null or transfer_to<>owner_id)
);
create index vi_ops_route_owner on vi_ops.route(owner_id,slot_start);
create table vi_ops.quota (
 network text not null, account_key text not null, tz text not null,
 local_day date not null, capacity int not null check(capacity>=0),
 min_interval_seconds int not null default 0 check(min_interval_seconds between 0 and 86400),
 primary key(network,account_key,local_day)
);
-- Immutable reservation attempts count towards capacity until independently reconciled.
create table vi_ops.routine (
 routine_key text primary key check(routine_key ~ '^[a-z0-9][a-z0-9_.:-]{0,119}$'),
 example_destination text not null,
 owner_id uuid not null references auth.users(id),
 title text not null check(length(title) between 1 and 250),
 tz text not null,
 local_time time not null,
 weekdays int[] not null check(cardinality(weekdays) between 1 and 7 and weekdays <@ array[1,2,3,4,5,6,7]),
 duration_minutes int not null check(duration_minutes between 1 and 1440),
 prep_hours int not null check(prep_hours between 0 and 168),
 environment text not null check(environment in ('own_cloud','tela2','muse','manual')),
 source_ref text not null check(length(source_ref) between 1 and 400),
 enabled boolean not null default false
);
create table vi_ops.claim (
 id bigint generated always as identity primary key,
 destination_key text not null references vi_ops.route(destination_key),
 network text not null,account_key text not null,local_day date not null,
 actor uuid not null references auth.users(id), claimed_at timestamptz not null default clock_timestamp(),
 foreign key(network,account_key,local_day) references vi_ops.quota(network,account_key,local_day)
);
create index vi_ops_claim_quota on vi_ops.claim(network,account_key,local_day);
create table vi_ops.approval (
 destination_key text not null references vi_ops.route(destination_key),
 revision_sha text not null check(revision_sha ~ '^[a-f0-9]{64}$'),
 actor uuid not null references auth.users(id),
 rationale text not null check(length(rationale) between 1 and 1000),
 approved_at timestamptz not null default clock_timestamp(),
 primary key(destination_key,revision_sha)
);
create table vi_ops.decision (
 work_key text primary key references vi_ops.work(work_key),
 impact text not null check(length(impact) between 1 and 1000),
 risk text not null check(length(risk) between 1 and 1000),
 options text not null check(length(options) between 1 and 2000),
 recommendation text not null check(length(recommendation) between 1 and 1000),
 resolution text check(length(resolution) between 1 and 1000),
 resolved_by uuid references auth.users(id),
 resolved_at timestamptz
);
create table vi_ops.media (
 media_key text primary key check(media_key ~ '^[a-z0-9][a-z0-9_.:-]{0,119}$'),
 work_key text not null references vi_ops.work(work_key),
 sha256 text not null check(sha256 ~ '^[a-f0-9]{64}$'),
 version text not null check(length(version) between 1 and 80),
 -- Opaque storage-catalog ID only; no direct paths, signed URLs, or credentials.
 reference text not null check(reference ~ '^asset:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'),
 kind text not null check(kind in ('original','derivative','temporary','print')),
 locale text,
 format text not null, bytes bigint check(bytes>=0), duration_ms bigint check(duration_ms>=0),
 license text, qa text not null check(qa in ('pending','approved','blocked')),
 expires_at timestamptz,
 check((kind='temporary')=(expires_at is not null)),
 unique(work_key,sha256,version)
);
create table vi_ops.notification (
 notification_key text primary key,
 work_key text references vi_ops.work(work_key),
 kind text not null check(kind in ('delivery','transfer','incident','decision','summary')),
 audience text not null check(audience in ('slack','vinicius')),
 actor uuid not null references auth.users(id),
 permalink text check(permalink ~ '^https://[a-zA-Z0-9-]+\.slack\.com/archives/[A-Z0-9]+/p[0-9]+$'),
 recorded_at timestamptz not null default clock_timestamp(),
 check((audience='slack' and permalink is not null) or (audience='vinicius' and permalink is null)),
 check(audience<>'vinicius' or kind in ('decision','incident','summary')),
 check(kind='summary' or work_key is not null)
);
create table vi_ops.metric (
 work_key text references vi_ops.work(work_key),
 metric_key text not null, source text not null, period_start timestamptz not null, period_end timestamptz not null,
 value numeric not null check(value>=0), unit text not null, evidence text not null,
 primary key(work_key,metric_key,source,period_start,period_end), check(period_end>period_start)
);
-- No direct Data API access, even for service_role. Authenticated RPCs have explicit checks.
do $$declare t text; begin
 foreach t in array array['gate','grants','work','dependencies','event','route','quota','routine','claim','approval','decision','media','notification','metric'] loop
 execute format('alter table vi_ops.%I enable row level security',t);
 execute format('revoke all on vi_ops.%I from public, anon, authenticated, service_role',t);
 end loop;
end$$;

create function vi_ops.admin() returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and coalesce(public.is_publisher_admin(),false)
$$;
create function vi_ops.module_allowed(p_user uuid,p_module text,p_locale text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.profiles p where p.id=p_user and p.role='admin')
 or exists(select 1 from public.vi_editorial_agents a join auth.users u on u.id=a.user_id
 join vi_ops.grants g on g.user_id=a.user_id
 where a.user_id=p_user and a.enabled and g.module=p_module
 and u.email_confirmed_at is not null and lower(trim(u.email))=a.approved_email
 and (select enabled from public.vi_editorial_gate where singleton)
 and not exists(select 1 from public.profiles p where p.id=p_user)
 and not exists(select 1 from public.affiliate_portal_accounts f where f.auth_user_id=p_user or f.email=a.approved_email)
 and (p_module not in ('articles','distribution') or exists(select 1 from public.vi_editorial_scopes s where s.user_id=p_user
 and (p_locale is null or s.locale=p_locale) and s.operation=case when p_module='articles' then 'article_draft' else 'receipt' end)))
$$;
create function vi_ops.visible(w vi_ops.work) returns boolean language sql stable security definer set search_path='' as $$
 select vi_ops.admin() or (not w.private and w.owner_id=auth.uid() and vi_ops.module_allowed(auth.uid(),w.module,w.locale))
$$;
create function vi_ops.require_write() returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not coalesce((select writes_enabled from vi_ops.gate where singleton),false)
 then raise exception 'ops_write_disabled' using errcode='42501';end if;
end$$;
-- Read model of canonical sources. If two models overlap, never treat either as independently eligible.
create view vi_ops.destinations as
with combined as (
 select d.identity_key as destination_key,d.network,d.account_key,d.locale,
 d.record->>'edition_key' edition_key,d.record->>'topic_key' title,d.record->>'format' format,
 (d.record->>'part_index')::int part,d.record->>'status' status,
 d.record->>'reason' reason,d.record->>'visibility' visibility,d.record->>'level' level,
 d.record->>'approval' approval,d.record->>'local_tz' tz,d.edition_at slot_at,d.observed_at stamp,
 d.record->>'receipt_id' receipt_id,d.record->>'permalink' permalink,d.record->>'evidence' evidence_kind,
 cardinality(d.conflict_codes)>0 conflict,'observation' origin,null::text sha
 from public.vi_distribution_current d
 union all
 select jsonb_build_array(d.network,d.account_key,i.locale,i.edition_key,1)::text,d.network,d.account_key,i.locale,i.edition_key,i.topic_key,'video',1,
 case when d.evidence_state='pending' and i.production_state='ready' then 'ready' when d.evidence_state='pending' then 'held' when d.evidence_state='reported' then 'accepted' else d.evidence_state end,
 case when i.production_state<>'ready' then 'qa' else null end,'public','publico',case when i.production_state='ready' then 'yes' else 'no' end,null,d.slot_at,d.updated_at,d.receipt_id,d.permalink,case when d.evidence_state='confirmed' then 'native_ui' else 'operator_report' end,
 d.version_match='historical_unverified','video',i.media_sha256
 from public.vi_video_destinations d join public.vi_video_inventory i using(edition_key)
), ranked as (
 select *,count(*) over(partition by destination_key) copies,row_number() over(partition by destination_key order by origin) rn
 from combined
), checked as (
 select r.*,exists(select 1 from combined c where c.destination_key<>r.destination_key and c.network=r.network
 and ((r.receipt_id is not null and c.account_key=r.account_key and c.receipt_id=r.receipt_id)
 or (r.permalink is not null and c.permalink=r.permalink))) receipt_conflict
 from ranked r where rn=1
)
select destination_key,network,account_key,locale,edition_key,title,format,part,
 case when copies>1 or conflict or receipt_conflict then 'uncertain' else status end status,
 reason,visibility,level,approval,tz,slot_at,stamp,
 case when copies=1 and not conflict and not receipt_conflict then receipt_id end receipt_id,
 case when copies=1 and not conflict and not receipt_conflict then permalink end permalink,
 copies>1 or conflict or receipt_conflict as conflict,origin,sha,evidence_kind
from checked;
create function vi_ops.dest_allowed(d vi_ops.destinations,p_user uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.profiles where id=p_user and role='admin') or
 (d.visibility='public' and d.level<>'harpia' and d.account_key is not null and d.approval='yes'
 and (d.network<>'whatsapp' or (lower(d.account_key)<>'whatsapp-harpia-pt' and coalesce((select writes_enabled from vi_ops.gate where singleton),false)))
 and vi_ops.module_allowed(p_user,'distribution',d.locale)
 and exists(select 1 from public.vi_editorial_scopes s where s.user_id=p_user and s.operation='receipt' and s.network=d.network and s.account_key=d.account_key and s.locale=d.locale))
$$;

-- Single bounded read, full-scope numbers computed before pagination. No credentials or private rows for agents.
create function public.vi_ops_snapshot(p_module text default null,p_locale text default null,p_status text default null,p_search text default null,p_page int default 1,p_from timestamptz default null,p_to timestamptz default null,p_owner uuid default null,p_network text default null,p_format text default null,p_dest_status text default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;is_admin boolean:=vi_ops.admin();
begin
 if auth.uid() is null or not (is_admin or exists(select 1 from vi_ops.grants g where g.user_id=auth.uid() and vi_ops.module_allowed(auth.uid(),g.module,null)))
 then raise exception 'ops_access_denied' using errcode='42501';end if;
 if p_page not between 1 and 10000 or length(coalesce(p_search,''))>100 then raise exception 'invalid_filter' using errcode='22023';end if;
 with work as materialized (select w.* from vi_ops.work w where vi_ops.visible(w)
 and (p_module is null or w.module=p_module) and (p_locale is null or w.locale=p_locale)
 and (p_status is null or w.status=p_status) and (p_owner is null or w.owner_id=p_owner)
 and (p_from is null or w.due_at>=p_from) and (p_to is null or w.due_at<p_to)
 and (p_search is null or w.title ilike '%'||p_search||'%' or w.work_key ilike '%'||p_search||'%')),
 dest as materialized (select d.*,r.owner_id,r.slot_start,r.slot_end,r.tz route_tz,r.environment,r.next_action,r.reason route_reason,r.due_at,r.reserved_by,r.reserved_until,r.transfer_to,r.version route_version,r.revision_sha, exists(select 1 from vi_ops.approval a where a.destination_key=d.destination_key and a.revision_sha=r.revision_sha) approved_revision
 from vi_ops.destinations d left join vi_ops.route r using(destination_key)
 where vi_ops.dest_allowed(d,auth.uid()) and (is_admin or r.owner_id=auth.uid() or r.transfer_to=auth.uid())
 and (p_network is null or d.network=p_network) and (p_format is null or d.format=p_format) and (p_dest_status is null or d.status=p_dest_status)
 and (p_locale is null or d.locale=p_locale) and (p_owner is null or r.owner_id=p_owner)
 and (p_from is null or coalesce(r.slot_start,d.slot_at)>=p_from) and (p_to is null or coalesce(r.slot_start,d.slot_at)<p_to)
 and (p_search is null or d.title ilike '%'||p_search||'%' or d.edition_key ilike '%'||p_search||'%'))
 select jsonb_build_object('admin',is_admin,'actor',auth.uid(),'write_enabled',(select writes_enabled from vi_ops.gate where singleton),'checked_at',now(),
 'counts',(select jsonb_build_object('total',count(*),'done',count(*) filter(where status='done'),'active',count(*) filter(where status in ('active','review')),'pending',count(*) filter(where status in ('planned','proposal','blocked')),'decisions',count(*) filter(where status='decision')) from work),
 'distribution',(select jsonb_build_object('total',count(*),'planned',count(*) filter(where status not in ('not_planned','nd','canceled')),'confirmed',count(*) filter(where status='confirmed' and (receipt_id is not null or permalink is not null)),'unverified',count(*) filter(where status in ('accepted','receipt_recorded','uncertain')),'recovery',count(*) filter(where status in ('held','failed','uncertain','expired') or (reserved_until<now() and status in ('ready','reserved','accepted')) or route_reason is not null)) from dest),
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
 from dest d join public.vi_distribution_current o on d.destination_key=o.identity_key where d.status='confirmed'),
 'work',coalesce((select jsonb_agg(to_jsonb(q)) from (select w.*,
 (select coalesce(jsonb_agg(jsonb_build_object('key',d.requires_key,'state',r.status)),'[]') from vi_ops.dependencies d join vi_ops.work r on r.work_key=d.requires_key where d.work_key=w.work_key and vi_ops.visible(r)) dependencies,
 (select coalesce(jsonb_agg(jsonb_build_object('action',e.action,'actor',e.actor,'at',e.happened_at) order by e.happened_at desc),'[]') from (select * from vi_ops.event where target=w.work_key order by happened_at desc limit 15)e) history,
 (select to_jsonb(x) from vi_ops.decision x where x.work_key=w.work_key) decision,
 (select coalesce(jsonb_agg(to_jsonb(m)),'[]') from vi_ops.media m where m.work_key=w.work_key and (is_admin or m.kind in ('derivative','temporary'))) media
 from work w order by priority,due_at nulls last,work_key limit 50 offset (p_page-1)*50)q),'[]'),
 'destinations',coalesce((select jsonb_agg(to_jsonb(q)) from (select * from dest order by coalesce(slot_start,slot_at) desc nulls last,destination_key limit 100 offset (p_page-1)*100)q),'[]'),
 'metrics',coalesce((select jsonb_agg(to_jsonb(q)) from (select m.* from vi_ops.metric m join work w using(work_key) order by period_end desc limit 100)q),'[]'),
 'notifications',case when is_admin then coalesce((select jsonb_agg(to_jsonb(q)) from (select * from vi_ops.notification n where n.work_key is null or exists(select 1 from work w where w.work_key=n.work_key and not w.private) order by recorded_at desc limit 50)q),'[]') else '[]'::jsonb end,
 'owners',coalesce((select jsonb_agg(jsonb_build_object('id',a.user_id,'label',a.label)) from public.vi_editorial_agents a where a.enabled and (is_admin or exists(select 1 from public.vi_editorial_scopes mine join public.vi_editorial_scopes theirs using(network,account_key,locale,operation) where mine.user_id=auth.uid() and theirs.user_id=a.user_id and mine.operation='receipt' and vi_ops.module_allowed(a.user_id,'distribution',mine.locale)))),'[]'),
 'grants',case when is_admin then coalesce((select jsonb_agg(to_jsonb(g)) from vi_ops.grants g),'[]') else '[]'::jsonb end,
 'routines',coalesce((select jsonb_agg(to_jsonb(q)) from (select r.* from vi_ops.routine r join vi_ops.destinations d on d.destination_key=r.example_destination where vi_ops.dest_allowed(d,auth.uid()) and (is_admin or r.owner_id=auth.uid()) order by r.local_time,r.routine_key limit 100)q),'[]'),
 'quota',case when is_admin then coalesce((select jsonb_agg(to_jsonb(q)) from (select v.*, (select count(*) from vi_ops.claim c where (c.network,c.account_key,c.local_day)=(v.network,v.account_key,v.local_day)) reserved from vi_ops.quota v order by local_day desc limit 50)q),'[]') else '[]'::jsonb end)
 into result;
 return result;
end$$;

-- One mutation endpoint, exact actor/operation replay and request hash semantics.
-- No action here invokes a provider, integrates Slack or changes a native publication status.
create function public.vi_ops_command(p_action text,p_target text,p_expected bigint,p_payload jsonb,p_operation uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare w vi_ops.work%rowtype;r vi_ops.route%rowtype;d vi_ops.destinations%rowtype;
 old vi_ops.event%rowtype; req jsonb; result jsonb; is_admin boolean:=vi_ops.admin();
 u uuid; new_status text; tz text; day date; cap int; used int; min_interval int; action_text text;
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
 tz:=p_payload->>'tz';
 if not exists(select 1 from pg_catalog.pg_timezone_names where name=tz) then raise exception 'invalid_timezone' using errcode='22023';end if;
 day:=(p_payload->>'local_day')::date;cap:=(p_payload->>'capacity')::int;
 perform pg_advisory_xact_lock(hashtextextended(d.network||':'||d.account_key||':'||day::text,93));
 if cap<(select count(*) from vi_ops.claim c where c.network=d.network and c.account_key=d.account_key and c.local_day=day) then raise exception 'quota_in_use' using errcode='22023';end if;
 insert into vi_ops.quota values(d.network,d.account_key,tz,day,cap,coalesce((p_payload->>'min_interval_seconds')::int,0)) on conflict(network,account_key,local_day) do update set capacity=excluded.capacity,min_interval_seconds=excluded.min_interval_seconds where vi_ops.quota.tz=excluded.tz;
 if not found then raise exception 'quota_timezone_change' using errcode='22023';end if;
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
 update vi_ops.route set reserved_by=null,reserved_until=null,reason=null,next_action=p_payload->>'next_action' where destination_key=p_target;
 elsif p_action='reserve' then
 if r.owner_id<>auth.uid() or r.reserved_by is not null or r.transfer_to is not null or r.reason is not null or d.status<>'ready' or d.conflict or d.approval<>'yes'
 or r.revision_sha is null or not exists(select 1 from vi_ops.approval a where a.destination_key=p_target and a.revision_sha=r.revision_sha) or (d.sha is not null and d.sha<>r.revision_sha) or now()<r.slot_start or now()>=r.slot_end then raise exception 'not_reservable_reconcile' using errcode='22023';end if;
 day:=(now() at time zone r.tz)::date;
 perform pg_advisory_xact_lock(hashtextextended(d.network||':'||d.account_key||':'||day::text,93));
 -- One actor/session (and shared Tela 2) cannot hold a second unresolved lease.
 perform pg_advisory_xact_lock(hashtextextended(r.owner_id::text,94));
 if r.environment='tela2' then perform pg_advisory_xact_lock(97542);end if;
 if exists(select 1 from vi_ops.route x where x.destination_key<>p_target and x.reserved_by is not null and (x.reserved_by=r.owner_id or (r.environment='tela2' and x.environment='tela2'))) then raise exception 'session_reserved' using errcode='22023';end if;
 select capacity,min_interval_seconds into cap,min_interval from vi_ops.quota q where q.network=d.network and q.account_key=d.account_key and q.local_day=day and q.tz=r.tz for update;
 select count(*) into used from vi_ops.claim c where c.network=d.network and c.account_key=d.account_key and c.local_day=day;
 if cap is null or used>=cap or exists(select 1 from vi_ops.claim c where c.network=d.network and c.account_key=d.account_key and c.claimed_at>now()-make_interval(secs=>min_interval)) then raise exception 'quota_unavailable' using errcode='22023';end if;
 insert into vi_ops.claim(destination_key,network,account_key,local_day,actor) values(p_target,d.network,d.account_key,day,auth.uid());
 update vi_ops.route set reserved_by=auth.uid(),reserved_until=least(r.slot_end,now()+interval '10 minutes') where destination_key=p_target;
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
-- Batch preview executes the same validations inside a rolled-back subtransaction.
-- Existing work is preserved by stable origin/key, even when its status subsequently changes.
create function public.vi_ops_import_work(p_records jsonb,p_preview boolean,p_digest text,p_operation uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare x jsonb;k text;w vi_ops.work%rowtype;digest text;n int:=0;repeated int:=0;result jsonb;
begin
 if not vi_ops.admin() then raise exception 'denied' using errcode='42501';end if;
 perform vi_ops.require_write();
 if p_operation is null or p_preview is null or jsonb_typeof(p_records)<>'array' or jsonb_array_length(p_records) not between 1 and 100 or pg_column_size(p_records)>500000 then raise exception 'invalid_manifest' using errcode='22023';end if;
 digest:=encode(sha256(convert_to(p_records::text,'UTF8')),'hex');
 if not p_preview and p_digest is distinct from digest then raise exception 'preview_required' using errcode='22023';end if;
 if (select count(distinct item->>'work_key') from jsonb_array_elements(p_records) item)<>jsonb_array_length(p_records) then raise exception 'duplicate_key' using errcode='23505';end if;
 perform pg_advisory_xact_lock(983243);
 begin
 for x in select value from jsonb_array_elements(p_records) loop
 if jsonb_typeof(x)<>'object' or not(x ?& array['work_key','module','title','objective','owner_id','phase','criterion','next_action','origin_ref']) or exists(select 1 from jsonb_object_keys(x) field_name where field_name not in ('work_key','parent_key','module','title','objective','owner_id','locale','priority','phase','due_at','progress_done','progress_total','criterion','next_action','origin_ref','private','status','evidence','reason')) then raise exception 'invalid_fields' using errcode='22023';end if;
 k:=x->>'work_key';
 select * into w from vi_ops.work where work_key=k for update;
 if found then
 if w.module is distinct from x->>'module' or w.origin_ref is distinct from x->>'origin_ref' or w.title is distinct from x->>'title' then raise exception 'legacy_identity_conflict' using errcode='23505';end if;
 repeated:=repeated+1;
 else
 perform public.vi_ops_command('create_work',k,null,x-'work_key',md5(p_operation::text||k)::uuid);
 n:=n+1;
 end if;
 end loop;
 result:=jsonb_build_object('inserted',n,'repeated',repeated,'digest',digest,'preview',p_preview);
 if p_preview then raise exception 'preview_rollback' using errcode='P0099';end if;
 exception when sqlstate 'P0099' then null;
 end;
 return result;
end$$;
revoke all on function public.vi_ops_import_work(jsonb,boolean,text,uuid) from public,anon,authenticated,service_role;
grant execute on function public.vi_ops_import_work(jsonb,boolean,text,uuid) to authenticated;
revoke all on all functions in schema vi_ops from public,anon,authenticated,service_role;
revoke all on function public.vi_ops_snapshot(text,text,text,text,int,timestamptz,timestamptz,uuid,text,text,text),public.vi_ops_command(text,text,bigint,jsonb,uuid) from public,anon,authenticated,service_role;
grant execute on function public.vi_ops_snapshot(text,text,text,text,int,timestamptz,timestamptz,uuid,text,text,text),public.vi_ops_command(text,text,bigint,jsonb,uuid) to authenticated;
commit;
