-- REVIEW ONLY. Apply after the video production guard; no production data changes.
begin;
-- Direction can suspend an exact ready version even if publication evidence exists.
-- Release requires the latest hold audit id and independent QA/license reference.
create function public.vi_video_set_hold(p_edition text,p_version text,p_sha text,p_action text,p_hold_id bigint,p_reason text,p_reference text,p_operation uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare i public.vi_video_inventory%rowtype; old public.vi_editorial_audit%rowtype; active public.vi_editorial_audit%rowtype;
 req jsonb; new_id bigint; next_state text;
begin
 if auth.uid() is null or not coalesce(public.is_publisher_admin(),false) then
  raise exception 'insufficient_privilege' using errcode='42501';end if;
 if p_edition is null or p_version is null or p_sha is null or p_sha!~'^[a-f0-9]{64}$' or p_operation is null
 or p_action is null or p_action not in ('video_hold','video_release_hold')
 or p_reference is null or p_reference!~'^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$'
 or p_reason is null
 or (p_action='video_hold' and (p_hold_id is not null or p_reason not in ('qa_conflict','license_unverified','integrity_conflict','other_review')))
 or (p_action='video_release_hold' and (p_hold_id is null or p_reason not in ('qa_revalidated','license_verified','manual_reconciled')))
 then raise exception 'invalid_hold_request' using errcode='22023';end if;
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text||p_operation::text,43));
 perform pg_advisory_xact_lock(hashtextextended(p_edition,44));
 req:=jsonb_build_object('edition',p_edition,'version',p_version,'sha',p_sha,'action',p_action,'hold_id',p_hold_id,'reason',p_reason,'reference',p_reference);
 select * into old from public.vi_editorial_audit where actor_id=auth.uid() and operation_key=p_operation;
 if found then
  if old.action<>p_action or old.evidence<>req then raise exception 'replay_conflict' using errcode='23505';end if;
  return jsonb_build_object('ok',true,'repeated',true,'audit_id',old.id);
 end if;
 select * into i from public.vi_video_inventory where edition_key=p_edition for update;
 if not found or i.version is distinct from p_version or i.media_sha256 is distinct from p_sha then
  raise exception 'requires_reconciliation' using errcode='22023';end if;
 select * into active from public.vi_editorial_audit where target_key=p_edition and action in ('video_hold','video_release_hold') order by id desc limit 1;
 if p_action='video_hold' then
  if i.production_state<>'ready' then raise exception 'requires_reconciliation' using errcode='22023';end if;
  next_state:='held';
 else
  if not coalesce((select import_enabled from public.vi_distribution_gate where singleton),false) then
   raise exception 'insufficient_privilege' using errcode='42501';end if;
  if i.production_state<>'held' or active.action is distinct from 'video_hold' or active.id is distinct from p_hold_id
    or active.evidence->>'version' is distinct from p_version or active.evidence->>'sha' is distinct from p_sha
  then raise exception 'requires_reconciliation' using errcode='22023';end if;
  if active.evidence->>'reason'='license_unverified' and p_reason<>'license_verified' then
    raise exception 'license_verification_required' using errcode='22023';end if;
  next_state:='ready';
 end if;
 update public.vi_video_inventory set production_state=next_state where edition_key=p_edition;
 insert into public.vi_editorial_audit(actor_id,action,target_key,operation_key,evidence)
 values(auth.uid(),p_action,p_edition,p_operation,req) returning id into new_id;
 return jsonb_build_object('ok',true,'repeated',false,'audit_id',new_id);
end $$;
revoke all on function public.vi_video_set_hold(text,text,text,text,bigint,text,text,uuid) from public,anon,authenticated,service_role;
grant execute on function public.vi_video_set_hold(text,text,text,text,bigint,text,text,uuid) to authenticated;

create function public.vi_video_current_hold(p_edition text)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a public.vi_editorial_audit%rowtype;
begin
 if auth.uid() is null or not coalesce(public.is_publisher_admin(),false) then
  raise exception 'insufficient_privilege' using errcode='42501';end if;
 select * into a from public.vi_editorial_audit where target_key=p_edition and action in ('video_hold','video_release_hold') order by id desc limit 1;
 if a.action is distinct from 'video_hold' then return null;end if;
 return jsonb_build_object('hold_id',a.id::text,'reason',a.evidence->>'reason','reference',a.evidence->>'reference','version',a.evidence->>'version','sha',a.evidence->>'sha','recorded_at',a.recorded_at);
end $$;
revoke all on function public.vi_video_current_hold(text) from public,anon,authenticated,service_role;
grant execute on function public.vi_video_current_hold(text) to authenticated;

-- Promote original review/held items normally, but never bypass a later explicit hold.
create or replace function public.vi_video_record_production(p_edition text,p_expected_version text,p_expected_state text,p_expected_sha text,p_version text,p_sha text,p_operation uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare i public.vi_video_inventory%rowtype; old public.vi_editorial_audit%rowtype; req jsonb; previous jsonb;
begin
 if not coalesce(public.is_publisher_admin(),false) or not coalesce((select import_enabled from public.vi_distribution_gate where singleton),false) then raise exception 'insufficient_privilege' using errcode='42501';end if;
 if p_operation is null or p_edition is null or p_expected_version is null or p_expected_state is null or p_expected_state not in ('ready','review','held') or p_sha is null or p_sha!~'^[a-f0-9]{64}$' or p_version is null then raise exception 'invalid_production' using errcode='22023';end if;
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text||p_operation::text,43));
 perform pg_advisory_xact_lock(hashtextextended(p_edition,44));
 select * into i from public.vi_video_inventory where edition_key=p_edition for update;
 if not found then raise exception 'unknown_edition' using errcode='22023';end if;
 req:=jsonb_build_object('edition',p_edition,'expected_version',p_expected_version,'expected_state',p_expected_state,'expected_sha',p_expected_sha,'version',p_version,'sha',p_sha);
 select * into old from public.vi_editorial_audit where actor_id=auth.uid() and operation_key=p_operation;
 if found then
  if old.action<>'video_production' or old.evidence->'request'<>req then raise exception 'replay_conflict' using errcode='23505';end if;
  return jsonb_build_object('ok',true,'repeated',true);
 end if;
 if p_version is distinct from ('sha-'||left(p_sha,16)) then raise exception 'invalid_production_version' using errcode='22023';end if;
 if i.version<>p_expected_version or i.production_state<>p_expected_state or i.media_sha256 is distinct from p_expected_sha
 or i.production_state not in ('review','held') then raise exception 'requires_reconciliation' using errcode='22023';end if;
 if i.production_state='held' and (select action from public.vi_editorial_audit where target_key=p_edition and action in ('video_hold','video_release_hold') order by id desc limit 1)='video_hold'
 then raise exception 'active_hold_requires_explicit_release' using errcode='22023';end if;
 perform 1 from public.vi_video_destinations where edition_key=p_edition order by network for update;
 if exists(select 1 from public.vi_video_destinations where edition_key=p_edition and (evidence_state not in ('nd','pending','not_planned') or receipt_id is not null or permalink is not null or version_match<>'nd' or slot_at is not null))
 then raise exception 'requires_reconciliation' using errcode='22023';end if;
 select jsonb_build_object('version',i.version,'state',i.production_state,'sha',i.media_sha256,
 'destinations',coalesce(jsonb_agg(jsonb_build_object('network',d.network,'account_key',d.account_key,'status',d.evidence_state,'receipt_id',d.receipt_id,'permalink',d.permalink,'observed_at',d.observed_at,'version_match',d.version_match,'slot_at',d.slot_at) order by d.network),'[]'::jsonb))
 into previous from public.vi_video_destinations d where d.edition_key=p_edition;
 update public.vi_video_inventory set version=p_version,production_state='ready',media_sha256=p_sha where edition_key=p_edition;
 insert into public.vi_editorial_audit(actor_id,action,target_key,operation_key,evidence)
 values(auth.uid(),'video_production',p_edition,p_operation,jsonb_build_object('request',req,'previous',previous));
 return jsonb_build_object('ok',true,'repeated',false);
end $$;
revoke all on function public.vi_video_record_production(text,text,text,text,text,text,uuid) from public,anon,authenticated,service_role;
grant execute on function public.vi_video_record_production(text,text,text,text,text,text,uuid) to authenticated;

-- Block new receipt writes on a suspended version, even if the caller used a stale screen.
create or replace function public.vi_video_record_receipt(p_edition text,p_network text,p_expected timestamptz,p_receipt text,p_permalink text,p_operation uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v public.vi_video_destinations%rowtype; i public.vi_video_inventory%rowtype; old public.vi_editorial_audit%rowtype; request jsonb;
begin
 if p_operation is null or p_expected is null or (p_receipt is null and p_permalink is null) or
 (p_receipt is not null and p_receipt!~'^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$') or not public.vi_video_permalink_ok(p_network,p_permalink)
 then raise exception 'invalid_receipt' using errcode='22023';end if;
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,15));
 -- Serialize against production holds before reading eligibility.
 perform pg_advisory_xact_lock(hashtextextended(p_edition,44));
 select * into i from public.vi_video_inventory where edition_key=p_edition;
 select * into v from public.vi_video_destinations where edition_key=p_edition and network=p_network for update;
 if not found or i.production_state<>'ready' or v.account_key is null or not (public.vi_editorial_allowed('receipt',p_network,v.account_key,i.locale) or (coalesce(public.is_publisher_admin(),false) and coalesce((select import_enabled from public.vi_distribution_gate where singleton),false)))
 then raise exception 'insufficient_privilege' using errcode='42501';end if;
 request:=jsonb_build_object('edition',p_edition,'network',p_network,'expected',p_expected,'receipt',p_receipt,'permalink',p_permalink);
 select * into old from public.vi_editorial_audit where actor_id=auth.uid() and operation_key=p_operation;
 if found then
  if old.action<>'video_receipt' or old.evidence<>request then raise exception 'replay_conflict' using errcode='23505';end if;
  return jsonb_build_object('ok',true,'repeated',true);
 end if;
 if v.updated_at<>p_expected or v.version_match='historical_unverified' or (v.receipt_id is not null and v.receipt_id is distinct from p_receipt) or (v.permalink is not null and v.permalink is distinct from p_permalink) or v.evidence_state not in ('pending','reported','draft','scheduled','nd') then raise exception 'requires_reconciliation' using errcode='22023';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_network||':'||v.account_key,17));
 if exists(select 1 from public.vi_video_destinations d where d.network=p_network and d.account_key=v.account_key and
 (d.edition_key<>p_edition) and ((p_receipt is not null and d.receipt_id=p_receipt) or (p_permalink is not null and d.permalink=p_permalink)))
 or exists(select 1 from public.vi_distribution_observations d where d.network=p_network and d.account_key=v.account_key and
 ((p_receipt is not null and d.receipt_id=p_receipt) or (p_permalink is not null and d.permalink=p_permalink))) then raise exception 'receipt_already_recorded_reconcile' using errcode='23505';end if;
 update public.vi_video_destinations set evidence_state='receipt_recorded',version_match='exact',receipt_id=p_receipt,permalink=p_permalink,
 observed_at=clock_timestamp(),updated_at=clock_timestamp() where edition_key=p_edition and network=p_network;
 insert into public.vi_editorial_audit(actor_id,action,target_key,operation_key,evidence)
 values(auth.uid(),'video_receipt',p_edition||':'||p_network,p_operation,request);
 return jsonb_build_object('ok',true,'repeated',false);
end $$;
revoke all on function public.vi_video_record_receipt(text,text,timestamptz,text,text,uuid) from public,anon,authenticated,service_role;
grant execute on function public.vi_video_record_receipt(text,text,timestamptz,text,text,uuid) to authenticated;

-- Indexed lookup; hold metadata appears only in the direction's existing checklist.
create index vi_editorial_audit_video_hold_lookup on public.vi_editorial_audit(target_key,id desc) where action in ('video_hold','video_release_hold');
create or replace function public.vi_video_checklist(p_page integer default 1)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare admin boolean:=coalesce(public.is_publisher_admin(),false);
begin
 if p_page is null or p_page not between 1 and 10000 then raise exception 'invalid_page' using errcode='22023';end if;
 if not admin and not exists(select 1 from public.vi_editorial_scopes s where s.user_id=auth.uid() and s.operation='receipt' and public.vi_editorial_allowed(s.operation,s.network,s.account_key,s.locale))
 then raise exception 'insufficient_privilege' using errcode='42501';end if;
 return jsonb_build_object('summary',(select jsonb_build_object('total',count(*),'ready',count(*) filter(where production_state='ready'),'review',count(*) filter(where production_state='review'),'held',count(*) filter(where production_state='held')) from public.vi_video_inventory i where admin or (i.production_state='ready' and exists(select 1 from public.vi_video_destinations d where d.edition_key=i.edition_key and d.account_key is not null and public.vi_editorial_allowed('receipt',d.network,d.account_key,i.locale)))),
 'items',coalesce((select jsonb_agg(to_jsonb(q)) from (
  select i.edition_key,i.topic_key,i.recorded_on,i.locale,i.version,i.production_state,i.media_sha256,
  d.network,d.account_key,d.slot_at,d.evidence_state,d.version_match,d.receipt_id,d.permalink,d.observed_at,d.updated_at,i.created_at as inventory_created_at,
  case when admin and i.production_state='held' then public.vi_video_current_hold(i.edition_key) else null end as hold
  from public.vi_video_inventory i join public.vi_video_destinations d using(edition_key)
  where admin or (i.production_state='ready' and d.account_key is not null and public.vi_editorial_allowed('receipt',d.network,d.account_key,i.locale))
  order by i.recorded_on desc,i.topic_key,i.locale,i.version,d.network limit 100 offset (p_page-1)*100) q),'[]'::jsonb));
end $$;
revoke all on function public.vi_video_checklist(integer) from public,anon,authenticated,service_role;
grant execute on function public.vi_video_checklist(integer) to authenticated;


commit;
