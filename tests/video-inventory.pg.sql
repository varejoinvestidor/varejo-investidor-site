\set ON_ERROR_STOP on
-- Reuses the same isolated bootstrap and tests; starts from a fresh db.
\ir editorial-access.pg.sql
\ir ../supabase/review/20261228_video_inventory.sql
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
do $$declare q jsonb;begin
 perform public.vi_video_record_production('fixture-video-b','v1','review',null,'v2',repeat('b',64),'60000000-0000-0000-0000-000000000001');
 perform public.vi_video_record_production('fixture-video-a','v1','ready',repeat('a',64),'v2',repeat('c',64),'60000000-0000-0000-0000-000000000002');
 q:=public.vi_video_checklist();
 if q#>>'{summary,total}'<>'2' or q#>>'{summary,ready}'<>'2' then raise exception 'aggregate wrong';end if;
 if not exists(select 1 from jsonb_array_elements(q->'items') x where x->>'edition_key'='fixture-video-a' and x->>'network'='facebook' and x->>'version_match'='historical_unverified' and x->>'receipt_id'='r1' and x->>'evidence_state'='reported') then raise exception 'historical receipt not preserved';end if;
 if public.vi_video_record_production('fixture-video-a','v1','ready',repeat('a',64),'v2',repeat('c',64),'60000000-0000-0000-0000-000000000002')->>'repeated'<>'true' then raise exception 'lifecycle replay';end if;
end $$;
reset role;
do $$begin
 begin
   update public.vi_video_destinations set account_key='fb-pt',evidence_state='reported',receipt_id='r1' where edition_key='fixture-video-b' and network='facebook';
   raise exception 'duplicate receipt admitted';
 exception when unique_violation then null;end;
end $$;
select 'PASS video inventory null account/time, exact scope, receipt CAS/replay, no confirmation or agent import' as result;
