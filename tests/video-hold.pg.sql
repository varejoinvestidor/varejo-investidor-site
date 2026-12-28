\set ON_ERROR_STOP on
-- Disposable test database only, using synthetic fixtures exclusively.
\ir video-inventory.pg.sql
\ir ../supabase/review/20261228_video_hold.sql

create temporary table original_destinations as select * from public.vi_video_destinations;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
do $$begin
 begin perform public.vi_video_set_hold('fixture-video-a','v1',repeat('a',64),'video_hold',null,'license_unverified','fixture-license','70000000-0000-0000-0000-000000000001');raise exception 'agent hold accepted';exception when insufficient_privilege then null;end;
 begin perform public.vi_video_current_hold('fixture-video-a');raise exception 'agent hold read accepted';exception when insufficient_privilege then null;end;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
do $$declare h bigint;begin
 begin perform public.vi_video_set_hold('fixture-video-a','wrong',repeat('a',64),'video_hold',null,'license_unverified','fixture-license','70000000-0000-0000-0000-000000000001');raise exception 'stale version accepted';exception when invalid_parameter_value then null;end;
 begin perform public.vi_video_set_hold('fixture-video-a','v1',repeat('c',64),'video_hold',null,'license_unverified','fixture-license','70000000-0000-0000-0000-000000000001');raise exception 'wrong hash accepted';exception when invalid_parameter_value then null;end;
 -- Suspending must be available to direction even when the import gate is off.
 h:=(public.vi_video_set_hold('fixture-video-a','v1',repeat('a',64),'video_hold',null,'license_unverified','fixture-license','70000000-0000-0000-0000-000000000001')->>'audit_id')::bigint;
 if h is null or public.vi_video_current_hold('fixture-video-a')->>'hold_id'<>h::text then raise exception 'hold missing';end if;
 if not exists(select 1 from jsonb_array_elements(public.vi_video_checklist()->'items') x where x->>'edition_key'='fixture-video-a' and x#>>'{hold,hold_id}'=h::text and x#>>'{hold,reason}'='license_unverified' and jsonb_typeof(x->'hold'->'hold_id')='string') then raise exception 'direction hold projection missing';end if;
 if public.vi_video_set_hold('fixture-video-a','v1',repeat('a',64),'video_hold',null,'license_unverified','fixture-license','70000000-0000-0000-0000-000000000001')->>'repeated'<>'true' then raise exception 'replay not idempotent';end if;
 begin perform public.vi_video_set_hold('fixture-video-a','v1',repeat('a',64),'video_hold',null,'qa_conflict','fixture-license','70000000-0000-0000-0000-000000000001');raise exception 'replay conflict accepted';exception when unique_violation then null;end;
 begin perform public.vi_video_set_hold('fixture-video-a','v1',repeat('a',64),'video_release_hold',h,'license_verified','fixture-proof','70000000-0000-0000-0000-000000000002');raise exception 'closed gate released';exception when insufficient_privilege then null;end;
 if not exists(select 1 from jsonb_array_elements(public.vi_video_checklist()->'items') x where x->>'edition_key'='fixture-video-a' and x->>'production_state'='held' and x->>'evidence_state'='confirmed') then raise exception 'hold changed receipt';end if;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
do $$begin
 if exists(select 1 from jsonb_array_elements(public.vi_video_checklist()->'items') x where x->>'edition_key'='fixture-video-a' or x->'hold' is distinct from 'null'::jsonb) then raise exception 'held edition or hold metadata leaked to agent';end if;
 begin perform public.vi_video_record_receipt('fixture-video-a','facebook',now(),'fixture-new-receipt',null,'70000000-0000-0000-0000-000000000003');raise exception 'held receipt accepted';exception when insufficient_privilege then null;end;
end $$;
reset role;
update public.vi_distribution_gate set import_enabled=true where singleton;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
do $$declare h bigint; h2 bigint;begin
 h:=(public.vi_video_current_hold('fixture-video-a')->>'hold_id')::bigint;
 begin perform public.vi_video_set_hold('fixture-video-a','v1',repeat('a',64),'video_release_hold',h,'qa_revalidated','fixture-proof','70000000-0000-0000-0000-000000000002');raise exception 'QA release bypassed license';exception when invalid_parameter_value then null;end;
 begin perform public.vi_video_set_hold('fixture-video-a','v1',repeat('a',64),'video_release_hold',h+100,'license_verified','fixture-proof','70000000-0000-0000-0000-000000000002');raise exception 'stale hold released';exception when invalid_parameter_value then null;end;
 perform public.vi_video_set_hold('fixture-video-a','v1',repeat('a',64),'video_release_hold',h,'license_verified','fixture-proof','70000000-0000-0000-0000-000000000002');
 if public.vi_video_current_hold('fixture-video-a') is not null then raise exception 'hold not cleared';end if;
 if not exists(select 1 from jsonb_array_elements(public.vi_video_checklist()->'items') x where x->>'edition_key'='fixture-video-a' and x->>'production_state'='ready' and x->'hold'='null'::jsonb and x->>'evidence_state'='confirmed') then raise exception 'released projection incorrect';end if;
 if public.vi_video_set_hold('fixture-video-a','v1',repeat('a',64),'video_release_hold',h,'license_verified','fixture-proof','70000000-0000-0000-0000-000000000002')->>'repeated'<>'true' then raise exception 'release retry';end if;
 h2:=(public.vi_video_set_hold('fixture-video-a','v1',repeat('a',64),'video_hold',null,'qa_conflict','fixture-second-hold','70000000-0000-0000-0000-000000000004')->>'audit_id')::bigint;
 if h2=h then raise exception 'hold identities reused';end if;
 begin perform public.vi_video_set_hold('fixture-video-a','v1',repeat('a',64),'video_release_hold',h,'qa_revalidated','fixture-recheck','70000000-0000-0000-0000-000000000005');raise exception 'old hold token released new hold';exception when invalid_parameter_value then null;end;
 perform public.vi_video_set_hold('fixture-video-a','v1',repeat('a',64),'video_release_hold',h2,'qa_revalidated','fixture-recheck','70000000-0000-0000-0000-000000000005');
 h:=(public.vi_video_set_hold('fixture-video-b','sha-'||repeat('b',16),repeat('b',64),'video_hold',null,'qa_conflict','fixture-held-clean','70000000-0000-0000-0000-000000000006')->>'audit_id')::bigint;
 begin perform public.vi_video_record_production('fixture-video-b','sha-'||repeat('b',16),'held',repeat('b',64),'sha-'||repeat('e',16),repeat('e',64),'70000000-0000-0000-0000-000000000007');raise exception 'generic production bypassed active hold';exception when invalid_parameter_value then null;end;
 perform public.vi_video_set_hold('fixture-video-b','sha-'||repeat('b',16),repeat('b',64),'video_release_hold',h,'qa_revalidated','fixture-recheck','70000000-0000-0000-0000-000000000008');
end $$;
reset role;
do $$begin
 if exists((select * from public.vi_video_destinations except select * from original_destinations) union all (select * from original_destinations except select * from public.vi_video_destinations)) then raise exception 'destination mutation';end if;
 if (select count(*) from public.vi_editorial_audit where action in ('video_hold','video_release_hold'))<>6 then raise exception 'audit count wrong';end if;
 if (select count(*) from public.vi_video_inventory where production_state='ready')<>3 then raise exception 'ready total wrong';end if;
 if has_function_privilege('anon','public.vi_video_set_hold(text,text,text,text,bigint,text,text,uuid)','execute') or has_function_privilege('service_role','public.vi_video_set_hold(text,text,text,text,bigint,text,text,uuid)','execute') then raise exception 'unexpected grant';end if;
end $$;
select 'PASS exact-version hold/release, gate, scope, stale token, replay, license, receipt preservation and bypass prevention' as result;
