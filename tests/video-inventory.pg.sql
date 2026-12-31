\set ON_ERROR_STOP on
-- Reuses the same isolated bootstrap and tests; starts from a fresh db.
\ir editorial-access.pg.sql
\ir ../supabase/review/20261228_video_inventory.sql
\ir ../supabase/review/20261228_video_production_guard.sql
do $$begin
 if not public.vi_video_permalink_ok('instagram','https://www.instagram.com/fixture.en/reel/Abc123/') or
 public.vi_video_permalink_ok('instagram','https://www.instagram.com/fixture.en/reel/Abc123/?tracking=x') or
 public.vi_video_permalink_ok('instagram','https://instagram.com.evil.test/fixture/reel/Abc123/') then raise exception 'permalink allowlist';end if;
end $$;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
select public.vi_editorial_configure('00000000-0000-0000-0000-000000000003','Muse fixture',true,'[{"network":"facebook","account_key":"fb-pt","locale":"pt","operation":"receipt"}]','10000000-0000-0000-0000-000000000011');
select public.vi_video_import('{"schema":"VI-video-inventory-v1","records":[{"edition_key":"fixture-video-a","topic_key":"gold","recorded_on":"2026-01-01","locale":"pt","version":"v1","production_state":"ready","media_sha256":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","destinations":[{"network":"facebook","account_key":"fb-pt","slot_at":null,"evidence_state":"reported","receipt_id":null,"permalink":null,"observed_at":null},{"network":"instagram","account_key":null,"slot_at":null,"evidence_state":"nd","receipt_id":null,"permalink":null,"observed_at":null}]},{"edition_key":"fixture-video-b","topic_key":"gold","recorded_on":"2026-01-01","locale":"en","version":"v1","production_state":"review","media_sha256":null,"destinations":[{"network":"facebook","account_key":null,"slot_at":null,"evidence_state":"nd","receipt_id":null,"permalink":null,"observed_at":null}]}]}','40000000-0000-0000-0000-000000000001');
do $$begin
 if jsonb_array_length(public.vi_video_checklist()->'items')<>3 then raise exception 'admin inventory wrong';end if;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
do $$declare q jsonb;stamp timestamptz;begin
 q:=public.vi_video_checklist();if jsonb_array_length(q->'items')<>1 then raise exception 'scope leak';end if;
 stamp:=(q#>>'{items,0,updated_at}')::timestamptz;
 begin perform public.vi_video_record_receipt('fixture-video-a','instagram',stamp,'r1',null,'50000000-0000-0000-0000-000000000001');raise exception 'unknown account';exception when insufficient_privilege then null;end;
 begin perform public.vi_video_record_receipt('fixture-video-a','facebook',stamp-interval '1 second','r1',null,'50000000-0000-0000-0000-000000000001');raise exception 'stale';exception when invalid_parameter_value then null;end;
 perform public.vi_video_record_receipt('fixture-video-a','facebook',stamp,'r1','https://facebook.com/fb-pt/posts/r1','50000000-0000-0000-0000-000000000001');
 if public.vi_video_checklist()#>>'{items,0,evidence_state}'<>'receipt_recorded' then raise exception 'not recorded';end if;
 if public.vi_video_record_receipt('fixture-video-a','facebook',stamp,'r1','https://facebook.com/fb-pt/posts/r1','50000000-0000-0000-0000-000000000001')->>'repeated'<>'true' then raise exception 'replay';end if;
 begin perform public.vi_video_import('{}','40000000-0000-0000-0000-000000000002');raise exception 'agent import';exception when insufficient_privilege then null;end;
end $$;
do $$begin
 begin perform public.vi_video_confirm_receipt('fixture-video-a','facebook',now(),'50000000-0000-0000-0000-000000000002');raise exception 'agent confirmation';exception when insufficient_privilege then null;end;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
do $$declare stamp timestamptz;begin
 select (x->>'updated_at')::timestamptz into stamp from jsonb_array_elements(public.vi_video_checklist()->'items') x where x->>'edition_key'='fixture-video-a' and x->>'network'='facebook';
 perform public.vi_video_confirm_receipt('fixture-video-a','facebook',stamp,'50000000-0000-0000-0000-000000000002');
 if not exists(select 1 from jsonb_array_elements(public.vi_video_checklist()->'items') x where x->>'evidence_state'='confirmed') then raise exception 'direction confirm failed';end if;
end $$;
reset role;
-- Additional isolated fixtures: held with account and no delivery, held with uncertain evidence,
-- and review with an independently detected historical receipt.
insert into public.vi_video_inventory(edition_key,topic_key,recorded_on,locale,version,production_state,media_sha256) values
 ('fixture-video-held','gold','2026-01-01','fr','pending','held',null),
 ('fixture-video-uncertain','gold','2026-01-01','es','pending','held',null),
 ('fixture-video-history','gold','2026-01-01','hi','pending','review',null);
insert into public.vi_video_destinations(edition_key,network,account_key,evidence_state,receipt_id,version_match) values
 ('fixture-video-held','facebook','fb-fr','pending',null,'nd'),
 ('fixture-video-uncertain','facebook','fb-es','uncertain',null,'nd'),
 ('fixture-video-history','facebook','fb-hi','reported','old-receipt','historical_unverified');
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
do $$begin
 begin perform public.vi_video_record_production('fixture-video-held','pending','held',null,'sha-'||repeat('b',16),repeat('b',64),'60000000-0000-0000-0000-000000000003');raise exception 'Muse promoted production';exception when insufficient_privilege then null;end;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
do $$declare q jsonb;before jsonb;after jsonb;begin
 q:=public.vi_video_checklist();
 select jsonb_agg(x-array['version','production_state','media_sha256'] order by x->>'edition_key',x->>'network') into before from jsonb_array_elements(q->'items') x;
 begin perform public.vi_video_record_production('fixture-video-b','stale','review',null,'sha-'||repeat('b',16),repeat('b',64),'60000000-0000-0000-0000-000000000001');raise exception 'stale accepted';exception when invalid_parameter_value then null;end;
 perform public.vi_video_record_production('fixture-video-b','v1','review',null,'sha-'||repeat('b',16),repeat('b',64),'60000000-0000-0000-0000-000000000001');
 if public.vi_video_record_production('fixture-video-b','v1','review',null,'sha-'||repeat('b',16),repeat('b',64),'60000000-0000-0000-0000-000000000001')->>'repeated'<>'true' then raise exception 'lifecycle replay';end if;
 begin perform public.vi_video_record_production('fixture-video-b','v1','review',null,'sha-'||repeat('c',16),repeat('c',64),'60000000-0000-0000-0000-000000000001');raise exception 'conflicting retry accepted';exception when unique_violation then null;end;
 perform public.vi_video_record_production('fixture-video-held','pending','held',null,'sha-'||repeat('d',16),repeat('d',64),'60000000-0000-0000-0000-000000000003');
 begin perform public.vi_video_record_production('fixture-video-a','v1','ready',repeat('a',64),'sha-'||repeat('c',16),repeat('c',64),'60000000-0000-0000-0000-000000000002');raise exception 'ready with receipt rewritten';exception when invalid_parameter_value then null;end;
 begin perform public.vi_video_record_production('fixture-video-b','sha-'||repeat('b',16),'ready',repeat('b',64),'sha-'||repeat('c',16),repeat('c',64),'60000000-0000-0000-0000-000000000002');raise exception 'ready without receipt rewritten';exception when invalid_parameter_value then null;end;
 begin perform public.vi_video_record_production('fixture-video-uncertain','pending','held',null,'sha-'||repeat('e',16),repeat('e',64),'60000000-0000-0000-0000-000000000002');raise exception 'uncertain rewritten';exception when invalid_parameter_value then null;end;
 begin perform public.vi_video_record_production('fixture-video-history','pending','review',null,'sha-'||repeat('f',16),repeat('f',64),'60000000-0000-0000-0000-000000000002');raise exception 'historical receipt rewritten';exception when invalid_parameter_value then null;end;
 q:=public.vi_video_checklist();
 if q#>>'{summary,total}'<>'5' or q#>>'{summary,ready}'<>'3' then raise exception 'aggregate wrong';end if;
 select jsonb_agg(x-array['version','production_state','media_sha256'] order by x->>'edition_key',x->>'network') into after from jsonb_array_elements(q->'items') x;
 if before is distinct from after then raise exception 'destination metadata changed';end if;
end $$;
reset role;
do $$begin
 if (select count(*) from public.vi_editorial_audit where action='video_production')<>2 then raise exception 'audit count wrong';end if;
end $$;
update public.vi_distribution_gate set import_enabled=false where singleton;
set role authenticated;
do $$begin
 begin perform public.vi_video_record_production('fixture-video-b','v1','review',null,'sha-'||repeat('b',16),repeat('b',64),'60000000-0000-0000-0000-000000000001');raise exception 'gate bypass';exception when insufficient_privilege then null;end;
end $$;
reset role;
do $$begin
 begin
   update public.vi_video_destinations set account_key='fb-pt',evidence_state='reported',receipt_id='r1' where edition_key='fixture-video-b' and network='facebook';
   raise exception 'duplicate receipt admitted';
 exception when unique_violation then null;end;
end $$;
select 'PASS video inventory null account/time, exact scope, receipt CAS/replay, no confirmation or agent import' as result;
