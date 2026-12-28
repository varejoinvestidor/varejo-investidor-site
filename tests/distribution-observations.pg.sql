\set ON_ERROR_STOP on
begin;
create role anon; create role authenticated; create role service_role bypassrls;
create schema auth;
create table public.profiles(id uuid primary key,role text);
insert into public.profiles values ('00000000-0000-0000-0000-000000000001','admin'),('00000000-0000-0000-0000-000000000002','editor');
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
create function public.is_publisher_admin() returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from public.profiles where id=auth.uid() and role='admin')$$;
commit;
\ir ../supabase/review/20261228_distribution_observations.sql
create function public.fixture(p_ref text default 'fixture-1',p_key text default 'edition-a',p_at text default '2026-01-01T12:00:00.000Z')
returns jsonb language sql immutable as $$
 select jsonb_build_object('network','threads','account_key','threads-pt','locale','pt','level','lobo','format','text',
 'edition_key',p_key,'topic_key','fixture','part_index',1,'part_count',5,'part_type','root',
 'edition_at','2026-01-01T11:00:00.000Z','local_tz','America/Sao_Paulo','observed_at',p_at,'verified_at','2026-01-01T11:59:00.000Z',
 'environment','tela2','status','confirmed','reason','none','evidence','native_ui','receipt_id','fake-proof','permalink',null,
 'source','native','source_ref',p_ref,'visibility','public','attempts',1,'lock_state','free','approval','yes','prepare_seconds',0,'reserve_seconds',4,'send_seconds',10,'receipt_seconds',12)
$$;
do $$begin
 if has_table_privilege('anon','public.vi_distribution_current','select') or has_table_privilege('service_role','public.vi_distribution_observations','select')
 or has_function_privilege('anon','public.vi_distribution_import(jsonb)','execute') then raise exception 'ACL exposed';end if;
 if has_table_privilege('authenticated','public.vi_distribution_observations','insert') or has_table_privilege('authenticated','public.vi_distribution_observations','update')
 or has_table_privilege('authenticated','public.vi_distribution_observations','delete') then raise exception 'direct mutation exposed';end if;
end $$;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
do $$begin
 begin perform public.vi_distribution_import(jsonb_build_array(public.fixture()));raise exception 'gate failed';exception when insufficient_privilege then null;end;
end $$;
reset role;
update public.vi_distribution_gate set import_enabled=true where singleton;
set role authenticated;
do $$declare x jsonb; n integer;begin
 x:=public.vi_distribution_import(jsonb_build_array(public.fixture()));
 if x->>'inserted'<>'1' then raise exception 'first insert';end if;
 x:=public.vi_distribution_import(jsonb_build_array(public.fixture()));
 if x->>'repeated'<>'1' then raise exception 'not idempotent';end if;
 begin perform public.vi_distribution_import(jsonb_build_array(public.fixture()||'{"reason":"other"}'));raise exception 'conflicting replay accepted';exception when unique_violation then null;end;
 select count(*) into n from public.vi_distribution_current;if n<>1 then raise exception 'wrong row count';end if;
 begin perform public.vi_distribution_import(jsonb_build_array(public.fixture('new-invalid'),public.fixture('invalid')||'{"phone":"test"}'));raise exception 'PII accepted';exception when invalid_parameter_value then null;end;
 select count(*) into n from public.vi_distribution_observations;if n<>1 then raise exception 'batch not atomic';end if;
 begin perform public.vi_distribution_import(jsonb_build_array(public.fixture('bad-proof')||'{"evidence":"api_accept"}'));raise exception 'acceptance promoted';exception when invalid_parameter_value then null;end;
 begin perform public.vi_distribution_import(jsonb_build_array(public.fixture('bad-export')||'{"source":"n8n_export"}'));raise exception 'export promoted';exception when invalid_parameter_value then null;end;
 begin perform public.vi_distribution_import(jsonb_build_array(public.fixture('bad-link')||'{"permalink":"https://example.test/post/123"}'));raise exception 'bad URL accepted';exception when invalid_parameter_value then null;end;
 begin perform public.vi_distribution_import(jsonb_build_array(public.fixture('bad-private')||'{"visibility":"private"}'));raise exception 'private data accepted';exception when invalid_parameter_value then null;end;
 -- New observation of the same edition in a different slot supersedes previous slot but not proof.
 perform public.vi_distribution_import(jsonb_build_array(public.fixture('second-observation','edition-a','2026-01-02T12:00:00.000Z')||'{"edition_at":"2026-01-02T11:00:00.000Z","status":"uncertain","reason":"uncertain","evidence":"operator_report"}'));
 if not exists(select 1 from public.vi_distribution_current where edition_at='2026-01-02T11:00:00Z' and 'state_conflict'=any(conflict_codes)) then raise exception 'missing state conflict';end if;
 -- Same receipt on a distinct identity must block both keys.
 perform public.vi_distribution_import(jsonb_build_array(public.fixture('other-source','edition-b')));
 if (select count(*) from public.vi_distribution_current where 'duplicate_receipt'=any(conflict_codes))<>2 then raise exception 'duplicated receipt missing';end if;
  x:=public.vi_distribution_report('2026-01-01','2026-01-04','{}'::jsonb,1,12);
  if x->>'total_parts'<>'2' or x->>'complete'<>'0' or x#>>'{states,conflict}'<>'2' then raise exception 'report conflict count mismatch';end if;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);
do $$begin
 if (select count(*) from public.vi_distribution_current)<>0 or (select count(*) from public.vi_distribution_observations)<>0 then raise exception 'editor can read';
 end if;
 begin perform public.vi_distribution_import(jsonb_build_array(public.fixture('editor')));raise exception 'editor can import';exception when insufficient_privilege then null;end;
 begin perform public.vi_distribution_report('2026-01-01','2026-01-04','{}',1,12);raise exception 'editor can report';exception when insufficient_privilege then null;end;
end $$;
reset role;
update public.vi_distribution_gate set import_enabled=false;
select 'PASS: admin only, gate defaults OFF, replay/atomicity, no PII, conflicts and editor isolation' as result;

-- Synthetic high-volume fixture seeded by owner only in this disposable database:
-- verify accurate counts beyond the former 5000-part client cap and bounded pages.
\timing on
insert into public.vi_distribution_observations(source,source_ref,observed_at,edition_at,identity_key,network,account_key,locale,status,receipt_id,permalink,part_count,record)
select 'native','fixture-volume-'||g,'2026-01-03T12:00Z','2026-01-03T11:00Z',
  jsonb_build_array('instagram','instagram-fixture','pt','fixture-'||g,1)::text,
  'instagram','instagram-fixture','pt','confirmed','proof-'||g,null,1,
  public.fixture('fixture-volume-'||g,'fixture-'||g,'2026-01-03T12:00:00.000Z')||
  jsonb_build_object('network','instagram','account_key','instagram-fixture','format','story','edition_at','2026-01-03T11:00:00.000Z',
   'verified_at','2026-01-03T11:59:00.000Z','part_type','standalone','part_count',1,'receipt_id','proof-'||g)
from generate_series(1,6001) g;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
do $$declare x jsonb;begin
 x:=public.vi_distribution_report('2026-01-01','2026-01-04','{"network":"instagram","format":"story"}'::jsonb,501,12);
 if x->>'total_parts'<>'6001' or x->>'edition_total'<>'6001' or x->>'complete'<>'6001'
   or x->>'page_count'<>'501' or jsonb_array_length(x->'parts')<>1 or x#>>'{format_matrix,instagram:story}'<>'6001'
   or x#>>'{states,confirmed}'<>'6001' then raise exception 'report pagination/count mismatch: %',x-'parts';end if;
end $$;
reset role;
select 'PASS: 6001 synthetic story observations, exact full-period count and complete editions on page 501' as result;
