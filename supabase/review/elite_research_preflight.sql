-- Read-only, run on the verified Elite project before any migration.
begin read only;
set local statement_timeout='15s';
select current_database() as db, current_setting('server_version') as server_version;
select table_name,column_name,data_type,is_nullable
from information_schema.columns
where table_schema='public' and table_name in ('elite_operations','elite_monthly_reports','profiles','elite_research_facts','elite_research_settings','elite_research_publications')
order by table_name,ordinal_position;
select schemaname,tablename,rowsecurity from pg_tables
where schemaname='public' and tablename in ('elite_operations','elite_monthly_reports','profiles','elite_research_facts','elite_research_settings','elite_research_publications');
select schemaname,tablename,policyname,roles,cmd from pg_policies where schemaname='public' and tablename in ('elite_operations','elite_monthly_reports','profiles','elite_research_facts','elite_research_settings','elite_research_publications') order by tablename,policyname;
select to_regprocedure('public.is_elite_editor()') as editor_function;
select report_month,status,show_public,count(*) as operation_count
from public.elite_operations group by report_month,status,show_public order by report_month,status,show_public;
select year,month_index,signals,pips,result_label,status_label from public.elite_monthly_reports order by year,month_index;
select asset,count(*) as rows from public.elite_operations where show_public group by asset order by asset;
select year,month_index,count(*) as duplicate_rows from public.elite_monthly_reports group by year,month_index having count(*)>1;
-- Coverage is evidence of availability only; difference does not prove missing trades.
with normalized as (
  select status, show_public,
    case when btrim(split_part(report_month,'/',2)) ~ '^[0-9]{4}$'
         and split_part(report_month,'/',3)='' then btrim(split_part(report_month,'/',2))::int end as yr,
    case when btrim(split_part(report_month,'/',1)) ~ '^(0?[1-9]|1[0-2])$'
         then btrim(split_part(report_month,'/',1))::int-1
         else array_position(array['janeiro','fevereiro','marco','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'],translate(lower(btrim(split_part(report_month,'/',1))),'ç','c'))-1 end as mi
  from public.elite_operations
), coverage as (
  select mi, count(*) filter(where show_public) public_rows,
    count(*) filter(where show_public and status='closed') closed_public_rows,
    count(*) filter(where show_public and status='active') active_public_rows
  from normalized where yr=2026 and mi between 0 and 11 group by mi
), monthly as (
  select month_index, count(*) summary_rows, min(signals) reported_signals
  from public.elite_monthly_reports where year=2026 group by month_index
)
select m.mi+1 as month,coalesce(r.summary_rows,0) summary_rows,
  case when r.summary_rows=1 then r.reported_signals end as stored_summary_signals,
  coalesce(c.public_rows,0) available_public_rows,coalesce(c.closed_public_rows,0) available_closed_rows,
  coalesce(c.active_public_rows,0) available_active_rows,
  case when r.summary_rows is null then 'summary_absent'
       when r.summary_rows<>1 then 'review_duplicate'
       when c.public_rows is null then 'detail_absent'
       when r.reported_signals<>c.public_rows then 'counts_differ_review'
       else 'counts_match_not_certified' end as coverage_status
from generate_series(0,11) as m(mi) left join monthly r on r.month_index=m.mi
left join coverage c on c.mi=m.mi order by m.mi;
rollback;
