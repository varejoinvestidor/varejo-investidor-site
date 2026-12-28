-- REVIEW ONLY. Passive inventory/checklist. Apply after distribution + editorial access review migrations.
-- No media binaries, publishing commands, queue, cron, or fabricated slots/accounts.
begin;
-- Instagram exposes both canonical /reel/id and username-prefixed reel permalinks.
-- Keep #161 validator unchanged; only broaden this checklist's explicitly whitelisted path.
create function public.vi_video_permalink_ok(p_network text,p_url text) returns boolean
language sql immutable set search_path='' as $$
select public.vi_distribution_permalink_ok(p_network,p_url) or (
 p_network='instagram' and length(p_url)<=300 and
 p_url ~ '^https://(www\.)?instagram\.com/@?[A-Za-z0-9_][A-Za-z0-9_.]{0,29}/(p|reel|reels)/[A-Za-z0-9_-]+/?$')
$$;
revoke all on function public.vi_video_permalink_ok(text,text) from public,anon,authenticated,service_role;
create table public.vi_video_inventory(
 edition_key text primary key check(edition_key ~ '^[a-z0-9][a-z0-9_.:-]{0,119}$'),
 topic_key text not null check(topic_key ~ '^[a-z0-9][a-z0-9_.:-]{0,119}$'),
 recorded_on date not null,
 locale text not null check(locale in ('pt','en','es','fr','hi','ar','fa','tr','ja','de','it','ru','id','pl','tl','ko','vi','th','bn','zh','ur','he','uk','ms')),
 version text not null check(version ~ '^[A-Za-z0-9][A-Za-z0-9_.:-]{0,79}$'),
 production_state text not null check(production_state in ('ready','review','held')),
 media_sha256 text check(media_sha256 ~ '^[a-f0-9]{64}$'),
 created_at timestamptz not null default now(),
 unique(topic_key,recorded_on,locale),
 check(production_state<>'ready' or media_sha256 is not null)
);
create table public.vi_video_destinations(
 edition_key text not null references public.vi_video_inventory(edition_key),
 network text not null check(network in ('facebook','instagram','threads','youtube','x','tiktok','binance','linkedin','okx')),
 account_key text check(account_key ~ '^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$'),
 slot_at timestamptz,
 version_match text not null default 'nd' check(version_match in ('exact','historical_unverified','nd')),
 evidence_state text not null check(evidence_state in ('nd','not_planned','pending','reported','draft','scheduled','receipt_recorded','confirmed','failed','uncertain')),
 receipt_id text check(receipt_id ~ '^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$'),
 permalink text,
 observed_at timestamptz,
 updated_at timestamptz not null default now(),
 primary key(edition_key,network),
 check(evidence_state not in ('confirmed','receipt_recorded') or (version_match='exact' and account_key is not null and observed_at is not null and (receipt_id is not null or permalink is not null))),
 check(evidence_state<>'scheduled' or (slot_at is not null and account_key is not null)),
 check(public.vi_video_permalink_ok(network,permalink))
);
create unique index vi_video_receipt_unique on public.vi_video_destinations(network,account_key,receipt_id) where account_key is not null and receipt_id is not null;
create unique index vi_video_permalink_unique on public.vi_video_destinations(network,permalink) where permalink is not null;
create index vi_video_dest_scope on public.vi_video_destinations(network,account_key,edition_key);
alter table public.vi_video_inventory enable row level security;
alter table public.vi_video_destinations enable row level security;
revoke all on public.vi_video_inventory,public.vi_video_destinations from public,anon,authenticated,service_role;
-- Administration-only import: exact replay, no silent overwrite, no fake timestamps, no operator promotions.
create function public.vi_video_import(p_manifest jsonb,p_operation uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r jsonb; d jsonb; item public.vi_video_inventory%rowtype; dest public.vi_video_destinations%rowtype;
 old public.vi_editorial_audit%rowtype; req_hash text; new_count integer:=0; repeat_count integer:=0;
begin
 if not coalesce(public.is_publisher_admin(),false) or not coalesce((select import_enabled from public.vi_distribution_gate where singleton),false)
 then raise exception 'insufficient_privilege' using errcode='42501';end if;
 if p_operation is null or p_manifest is null or jsonb_typeof(p_manifest)<>'object' or p_manifest->>'schema'<>'VI-video-inventory-v1'
 or not(p_manifest ?& array['schema','records']) or exists(select 1 from jsonb_object_keys(p_manifest) k where k not in ('schema','records'))
 or jsonb_typeof(p_manifest->'records')<>'array' or jsonb_array_length(p_manifest->'records') not between 1 and 100
 or pg_column_size(p_manifest)>1200000 then raise exception 'invalid_manifest' using errcode='22023';end if;
 req_hash:=encode(sha256(convert_to(p_manifest::text,'UTF8')),'hex');
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text||p_operation::text,43));
 select * into old from public.vi_editorial_audit where actor_id=auth.uid() and operation_key=p_operation;
 if found then
   if old.action<>'video_import' or old.evidence->>'hash'<>req_hash then raise exception 'replay_conflict' using errcode='23505';end if;
   return old.evidence->'result';
 end if;
 for r in select value from jsonb_array_elements(p_manifest->'records') loop
  if jsonb_typeof(r)<>'object' or not(r ?& array['edition_key','topic_key','recorded_on','locale','version','production_state','media_sha256','destinations'])
  or exists(select 1 from jsonb_object_keys(r) k where k not in ('edition_key','topic_key','recorded_on','locale','version','production_state','media_sha256','destinations'))
  or (r->>'recorded_on') !~ '^\d{4}-\d{2}-\d{2}$' or jsonb_typeof(r->'destinations')<>'array'
  or jsonb_array_length(r->'destinations') not between 1 and 9 then raise exception 'invalid_video' using errcode='22023';end if;
  perform pg_advisory_xact_lock(hashtextextended(r->>'edition_key',44));
  select * into item from public.vi_video_inventory where edition_key=r->>'edition_key';
  if found then
   if jsonb_build_array(item.topic_key,item.recorded_on::text,item.locale,item.version,item.production_state,item.media_sha256) is distinct from
      jsonb_build_array(r->>'topic_key',r->>'recorded_on',r->>'locale',r->>'version',r->>'production_state',r->>'media_sha256')
   then raise exception 'inventory_conflict' using errcode='23505';end if;
   repeat_count:=repeat_count+1;
  else
   insert into public.vi_video_inventory(edition_key,topic_key,recorded_on,locale,version,production_state,media_sha256)
   values(r->>'edition_key',r->>'topic_key',(r->>'recorded_on')::date,r->>'locale',r->>'version',r->>'production_state',r->>'media_sha256');
   new_count:=new_count+1;
  end if;
  if (select count(distinct x->>'network') from jsonb_array_elements(r->'destinations') x)<>jsonb_array_length(r->'destinations') then raise exception 'repeated_network' using errcode='22023';end if;
  for d in select value from jsonb_array_elements(r->'destinations') loop
   if jsonb_typeof(d)<>'object' or not(d ?& array['network','account_key','slot_at','evidence_state','receipt_id','permalink','observed_at'])
   or exists(select 1 from jsonb_object_keys(d) k where k not in ('network','account_key','slot_at','evidence_state','receipt_id','permalink','observed_at','version_match'))
   or (d->>'observed_at')::timestamptz>now()
   or (d->>'observed_at' is not null and d->>'observed_at' !~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$')
   or (d->>'slot_at' is not null and d->>'slot_at' !~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$')
   or (d->>'evidence_state')='confirmed'
   then raise exception 'invalid_destination_or_unverified_confirmation' using errcode='22023';end if;
   select * into dest from public.vi_video_destinations v where v.edition_key=r->>'edition_key' and v.network=d->>'network';
   if found then
    if jsonb_build_array(dest.account_key,dest.slot_at,dest.evidence_state,dest.receipt_id,dest.permalink,dest.observed_at,dest.version_match) is distinct from
      jsonb_build_array(d->>'account_key',(d->>'slot_at')::timestamptz,d->>'evidence_state',d->>'receipt_id',d->>'permalink',(d->>'observed_at')::timestamptz,coalesce(d->>'version_match','nd'))
    then raise exception 'destination_conflict' using errcode='23505';end if;
   else
    insert into public.vi_video_destinations(edition_key,network,account_key,slot_at,evidence_state,receipt_id,permalink,observed_at,version_match)
    values(r->>'edition_key',d->>'network',d->>'account_key',(d->>'slot_at')::timestamptz,d->>'evidence_state',d->>'receipt_id',d->>'permalink',(d->>'observed_at')::timestamptz,coalesce(d->>'version_match','nd'));
   end if;
  end loop;
 end loop;
 insert into public.vi_editorial_audit(actor_id,action,target_key,operation_key,evidence)
 values(auth.uid(),'video_import','video-inventory',p_operation,jsonb_build_object('hash',req_hash,'result',jsonb_build_object('inserted',new_count,'repeated',repeat_count)));
 return jsonb_build_object('inserted',new_count,'repeated',repeat_count);
end $$;
revoke all on function public.vi_video_import(jsonb,uuid) from public,anon,authenticated,service_role;
grant execute on function public.vi_video_import(jsonb,uuid) to authenticated;

-- Exact grant scope. No profile or authorization by destination alone. Direction sees unassigned rows.
create function public.vi_video_checklist(p_page integer default 1)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare admin boolean:=coalesce(public.is_publisher_admin(),false);
begin
 if p_page is null or p_page not between 1 and 10000 then raise exception 'invalid_page' using errcode='22023';end if;
 if not admin and not exists(select 1 from public.vi_editorial_scopes s where s.user_id=auth.uid() and s.operation='receipt' and public.vi_editorial_allowed(s.operation,s.network,s.account_key,s.locale))
 then raise exception 'insufficient_privilege' using errcode='42501';end if;
 return jsonb_build_object('summary',(select jsonb_build_object('total',count(*),'ready',count(*) filter(where production_state='ready'),'review',count(*) filter(where production_state='review'),'held',count(*) filter(where production_state='held')) from public.vi_video_inventory i where admin or (i.production_state='ready' and exists(select 1 from public.vi_video_destinations d where d.edition_key=i.edition_key and d.account_key is not null and public.vi_editorial_allowed('receipt',d.network,d.account_key,i.locale)))),
 'items',coalesce((select jsonb_agg(to_jsonb(q)) from (
  select i.edition_key,i.topic_key,i.recorded_on,i.locale,i.version,i.production_state,i.media_sha256,
  d.network,d.account_key,d.slot_at,d.evidence_state,d.version_match,d.receipt_id,d.permalink,d.observed_at,d.updated_at,i.created_at as inventory_created_at
  from public.vi_video_inventory i join public.vi_video_destinations d using(edition_key)
  where admin or (i.production_state='ready' and d.account_key is not null and public.vi_editorial_allowed('receipt',d.network,d.account_key,i.locale))
  order by i.recorded_on desc,i.topic_key,i.locale,i.version,d.network limit 100 offset (p_page-1)*100) q),'[]'::jsonb));
end $$;
revoke all on function public.vi_video_checklist(integer) from public,anon,authenticated,service_role;
grant execute on function public.vi_video_checklist(integer) to authenticated;

-- Record by current scope and CAS, no change to slot, account or production status.
create function public.vi_video_record_receipt(p_edition text,p_network text,p_expected timestamptz,p_receipt text,p_permalink text,p_operation uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v public.vi_video_destinations%rowtype; i public.vi_video_inventory%rowtype; old public.vi_editorial_audit%rowtype; request jsonb;
begin
 if p_operation is null or p_expected is null or (p_receipt is null and p_permalink is null) or
 (p_receipt is not null and p_receipt!~'^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$') or not public.vi_video_permalink_ok(p_network,p_permalink)
 then raise exception 'invalid_receipt' using errcode='22023';end if;
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,15));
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
-- Direction independently observes a previously recorded receipt in the destination.
create function public.vi_video_confirm_receipt(p_edition text,p_network text,p_expected timestamptz,p_operation uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v public.vi_video_destinations%rowtype; old public.vi_editorial_audit%rowtype; request jsonb;
begin
 if not coalesce(public.is_publisher_admin(),false) or not coalesce((select import_enabled from public.vi_distribution_gate where singleton),false)
 then raise exception 'insufficient_privilege' using errcode='42501';end if;
 if p_operation is null or p_expected is null then raise exception 'invalid_receipt' using errcode='22023';end if;
 request:=jsonb_build_object('edition',p_edition,'network',p_network,'expected',p_expected);
 select * into v from public.vi_video_destinations where edition_key=p_edition and network=p_network for update;
 if not found then raise exception 'unknown_destination' using errcode='22023';end if;
 select * into old from public.vi_editorial_audit where actor_id=auth.uid() and operation_key=p_operation;
 if found then
  if old.action<>'video_confirm' or old.evidence<>request then raise exception 'replay_conflict' using errcode='23505';end if;
  return jsonb_build_object('ok',true,'repeated',true);
 end if;
 if v.updated_at<>p_expected or v.evidence_state<>'receipt_recorded' or v.version_match<>'exact' or v.account_key is null or v.observed_at is null
 or (v.receipt_id is null and v.permalink is null) then raise exception 'requires_reconciliation' using errcode='22023';end if;
 update public.vi_video_destinations set evidence_state='confirmed',observed_at=clock_timestamp(),updated_at=clock_timestamp() where edition_key=p_edition and network=p_network;
 insert into public.vi_editorial_audit(actor_id,action,target_key,operation_key,evidence)
 values(auth.uid(),'video_confirm',p_edition||':'||p_network,p_operation,request);
 return jsonb_build_object('ok',true,'repeated',false);
end $$;
revoke all on function public.vi_video_confirm_receipt(text,text,timestamptz,uuid) from public,anon,authenticated,service_role;
grant execute on function public.vi_video_confirm_receipt(text,text,timestamptz,uuid) to authenticated;
-- Direction may assign an unknown destination exactly once after native account verification.
-- Existing assigned destinations cannot be redirected. Slot stays as recorded (possibly null).
create function public.vi_video_assign_account(p_edition text,p_network text,p_expected timestamptz,p_account text,p_operation uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v public.vi_video_destinations%rowtype; old public.vi_editorial_audit%rowtype; request jsonb;
begin
 if not coalesce(public.is_publisher_admin(),false) or not coalesce((select import_enabled from public.vi_distribution_gate where singleton),false) then raise exception 'insufficient_privilege' using errcode='42501';end if;
 if p_operation is null or p_expected is null or p_account is null or p_account!~'^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$' then raise exception 'invalid_account' using errcode='22023';end if;
 request:=jsonb_build_object('edition',p_edition,'network',p_network,'expected',p_expected,'account',p_account);
 select * into v from public.vi_video_destinations where edition_key=p_edition and network=p_network for update;
 if not found then raise exception 'unknown_destination' using errcode='22023';end if;
 select * into old from public.vi_editorial_audit where actor_id=auth.uid() and operation_key=p_operation;
 if found then
 if old.action<>'video_assign' or old.evidence<>request then raise exception 'replay_conflict' using errcode='23505';end if;
 return jsonb_build_object('ok',true,'repeated',true);end if;
 if v.updated_at<>p_expected or v.account_key is not null or v.evidence_state not in ('nd','reported','pending','draft','uncertain','failed') then raise exception 'requires_reconciliation' using errcode='22023';end if;
 update public.vi_video_destinations set account_key=p_account,updated_at=clock_timestamp() where edition_key=p_edition and network=p_network;
 insert into public.vi_editorial_audit(actor_id,action,target_key,operation_key,evidence)
 values(auth.uid(),'video_assign',p_edition||':'||p_network,p_operation,request);
 return jsonb_build_object('ok',true,'repeated',false);
end $$;
revoke all on function public.vi_video_assign_account(text,text,timestamptz,text,uuid) from public,anon,authenticated,service_role;
grant execute on function public.vi_video_assign_account(text,text,timestamptz,text,uuid) to authenticated;
-- Direction-only lifecycle. Ready versions require exact SHA and immutable edition identity.
-- New files never inherit confirmation of prior files. History retained in immutable actor audit.
create function public.vi_video_record_production(p_edition text,p_expected_version text,p_expected_state text,p_expected_sha text,p_version text,p_sha text,p_operation uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare i public.vi_video_inventory%rowtype; old public.vi_editorial_audit%rowtype; req jsonb; previous jsonb; changed boolean;
begin
 if not coalesce(public.is_publisher_admin(),false) or not coalesce((select import_enabled from public.vi_distribution_gate where singleton),false) then raise exception 'insufficient_privilege' using errcode='42501';end if;
 if p_operation is null or p_expected_version is null or p_expected_state not in ('ready','review','held') or p_version is null or p_version!~'^[A-Za-z0-9][A-Za-z0-9_.:-]{0,79}$' or p_sha is null or p_sha!~'^[a-f0-9]{64}$' then raise exception 'invalid_production' using errcode='22023';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_edition,44));
 select * into i from public.vi_video_inventory where edition_key=p_edition for update;
 if not found then raise exception 'unknown_edition' using errcode='22023';end if;
 req:=jsonb_build_object('edition',p_edition,'expected_version',p_expected_version,'expected_state',p_expected_state,'expected_sha',p_expected_sha,'version',p_version,'sha',p_sha);
 select * into old from public.vi_editorial_audit where actor_id=auth.uid() and operation_key=p_operation;
 if found then
 if old.action<>'video_production' or old.evidence->'request'<>req then raise exception 'replay_conflict' using errcode='23505';end if;
 return jsonb_build_object('ok',true,'repeated',true);end if;
 if i.version<>p_expected_version or i.production_state<>p_expected_state or i.media_sha256 is distinct from p_expected_sha
 or (i.production_state='ready' and (i.version=p_version or i.media_sha256=p_sha))
 then raise exception 'requires_reconciliation' using errcode='22023';end if;
 changed:=i.version<>p_version or i.media_sha256 is distinct from p_sha;
 perform 1 from public.vi_video_destinations where edition_key=p_edition order by network for update;
 select jsonb_build_object('version',i.version,'state',i.production_state,'sha',i.media_sha256,
 'destinations',coalesce(jsonb_agg(jsonb_build_object('network',d.network,'account_key',d.account_key,'status',d.evidence_state,'receipt_id',d.receipt_id,'permalink',d.permalink,'observed_at',d.observed_at,'version_match',d.version_match)),'[]'::jsonb))
 into previous from public.vi_video_destinations d where d.edition_key=p_edition;
 if changed then
 -- Lock rows before the update; the receipt writer locks identical rows. CAS catches old screens.
 update public.vi_video_destinations set version_match='historical_unverified',
 evidence_state=case when evidence_state in ('uncertain','failed') then evidence_state else 'reported' end,
 updated_at=clock_timestamp()
 where edition_key=p_edition and (evidence_state in ('draft','scheduled','reported','receipt_recorded','confirmed','uncertain','failed') or receipt_id is not null or permalink is not null);
 update public.vi_video_destinations set version_match='nd',updated_at=clock_timestamp()
 where edition_key=p_edition and evidence_state in ('nd','pending','not_planned') and version_match<>'historical_unverified';
 end if;
 update public.vi_video_inventory set version=p_version,production_state='ready',media_sha256=p_sha where edition_key=p_edition;
 insert into public.vi_editorial_audit(actor_id,action,target_key,operation_key,evidence)
 values(auth.uid(),'video_production',p_edition,p_operation,jsonb_build_object('request',req,'previous',previous));
 return jsonb_build_object('ok',true,'repeated',false);
end $$;
revoke all on function public.vi_video_record_production(text,text,text,text,text,text,uuid) from public,anon,authenticated,service_role;
grant execute on function public.vi_video_record_production(text,text,text,text,text,text,uuid) to authenticated;
commit;
