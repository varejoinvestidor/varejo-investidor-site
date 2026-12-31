-- REVIEW ONLY. Existing work keys, no inserts, no publishing or grant changes.
-- Apply after separate migration authorization and verified backup. Gates remain OFF.
begin;
create function public.vi_ops_reconcile_work(p_records jsonb,p_preview boolean,p_digest text,p_operation uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare x jsonb;k text;w vi_ops.work%rowtype;payload jsonb;digest text;n int:=0;repeated int:=0;result jsonb;receipt jsonb;source text;cut text;
begin
 if not vi_ops.admin() then raise exception 'denied' using errcode='42501';end if;
 perform vi_ops.require_write();
 if p_operation is null or p_preview is null or p_records is null or jsonb_typeof(p_records)<>'array' or jsonb_array_length(p_records) not between 1 and 100 or pg_column_size(p_records)>500000 then raise exception 'invalid_reconciliation' using errcode='22023';end if;
 digest:=encode(sha256(convert_to(p_records::text,'UTF8')),'hex');
 if not p_preview and p_digest is distinct from digest then raise exception 'preview_required' using errcode='22023';end if;
 if (select count(distinct item->>'work_key') from jsonb_array_elements(p_records) item)<>jsonb_array_length(p_records) then raise exception 'duplicate_key' using errcode='23505';end if;
 perform pg_advisory_xact_lock(983243);
 begin
 for x in select value from jsonb_array_elements(p_records) order by value->>'work_key' loop
  if jsonb_typeof(x)<>'object' or not(x ?& array['work_key','expected_version','source_ref','observed_at','patch']) or exists(select 1 from jsonb_object_keys(x) f where f not in ('work_key','expected_version','source_ref','observed_at','patch')) then raise exception 'invalid_fields' using errcode='22023';end if;
  if jsonb_typeof(x->'expected_version')<>'number' or (x->>'expected_version') !~ '^[1-9][0-9]*$' then raise exception 'expected_version_required' using errcode='22023';end if;
  k:=x->>'work_key'; source:=x->>'source_ref'; cut:=x->>'observed_at'; payload:=x->'patch';
  if coalesce(source,'') !~ '^https://(chatgpt\.com/space/page_[a-z0-9]+|app\.slack\.com/archives/[A-Z0-9]+/p[0-9]+|www\.varejoinvestidor\.com/admin/[a-z0-9_/-]+)$' then raise exception 'verified_source_reference_required' using errcode='22023';end if;
  if coalesce(cut,'') !~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-][0-9]{2}:[0-9]{2})$' or cut::timestamptz>clock_timestamp() then raise exception 'observed_at_required' using errcode='22023';end if;
  if jsonb_typeof(payload)<>'object' or exists(select 1 from jsonb_object_keys(payload) f where f not in ('phase','status','next_action','evidence','reason','progress_done','progress_total','due_at','priority')) or coalesce(payload->>'evidence','')='' then raise exception 'invalid_patch' using errcode='22023';end if;
  if (payload?'progress_done')<>(payload?'progress_total') then raise exception 'progress_pair_required' using errcode='22023';end if;
  payload:=jsonb_set(payload,'{evidence}',to_jsonb((payload->>'evidence')||' | Fonte: '||source||' | Corte: '||cut));
  select * into w from vi_ops.work where work_key=k for update;
  if not found then raise exception 'existing_work_required' using errcode='22023';end if;
  -- Let command perform existing permission, CAS, state and dependency checks.
  -- Deterministic operation IDs permit exact replay; changed content is rejected.
  receipt:=public.vi_ops_command('update_work',k,(x->>'expected_version')::bigint,payload,md5(p_operation::text||':'||k)::uuid);
  if receipt->>'repeated'='true' then repeated:=repeated+1;else n:=n+1;end if;
 end loop;
 result:=jsonb_build_object('updated',n,'repeated',repeated,'digest',digest,'preview',p_preview,'total',jsonb_array_length(p_records));
 if p_preview then raise exception 'preview_rollback' using errcode='P0099';end if;
 exception when sqlstate 'P0099' then null;
 end;
 return result;
end$$;
revoke all on function public.vi_ops_reconcile_work(jsonb,boolean,text,uuid) from public,anon,authenticated,service_role;
grant execute on function public.vi_ops_reconcile_work(jsonb,boolean,text,uuid) to authenticated;
commit;
