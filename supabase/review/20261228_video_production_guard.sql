-- REVIEW ONLY. Apply after 20261228_video_inventory.sql. Preserve gate and audit.
-- Restrict existing QA lifecycle to review/held -> ready; never rewrite destinations.
begin;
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
commit;
