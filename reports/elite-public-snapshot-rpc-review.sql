-- REVIEW: safe additive RPC; apply before deploying the server reader.
-- The response is internal service-role input, never a public response.
begin;
set local lock_timeout='2s';
create or replace function public.read_elite_public_snapshot_v1()
returns jsonb
language sql
stable
security invoker
set search_path=pg_catalog,public
as $$
 select jsonb_build_object(
  'operations',coalesce((
   select jsonb_agg(to_jsonb(r) order by r.sort_order asc,r.updated_at desc,r.id asc)
   from (select id,asset,direction,status,signal_tier,result_pips,result_label,report_month,traded_on,
         updated_label,sort_order,show_public,signal_number,entry_price,take_price,stop_price,close_outcome,updated_at
         from public.elite_operations where show_public is true) r
  ),'[]'::jsonb),
  'monthly',coalesce((
   select jsonb_agg(to_jsonb(m) order by m.year,m.month_index)
   from (select id,year,month_index,month_label,signals,pips,result_label,status_label,assets
         from public.elite_monthly_reports) m
  ),'[]'::jsonb)
 );
$$;
revoke all on function public.read_elite_public_snapshot_v1() from public,anon,authenticated;
grant execute on function public.read_elite_public_snapshot_v1() to service_role;
notify pgrst, 'reload schema';
commit;
