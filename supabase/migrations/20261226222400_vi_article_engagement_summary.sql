-- Aggregate only existing consented records. No new tracking, source data changes, or personal identifiers.
begin;
set local lock_timeout='2s';
create or replace function public.analytics_article_engagement_v1(p_from timestamptz,p_to timestamptz)
returns table(article_path_views bigint, formiga_cta_clicks bigint, lobo_cta_clicks bigint)
language sql stable security definer
set search_path=pg_catalog
as $$
  with events as materialized (
    select kind,visit_id,element_key from public.site_analytics_events
    where p_to>p_from and p_to-p_from<=interval '90 days'
      and occurred_at>=p_from and occurred_at<p_to and visit_id is not null and path='/artigos'
  )
  select
    case when count(distinct visit_id) filter(where kind='page_view')>=5 then count(*) filter(where kind='page_view') end,
    case when count(distinct visit_id) filter(where kind='click' and element_key='canal_formiga_banner_click')>=5 then count(*) filter(where kind='click' and element_key='canal_formiga_banner_click') end,
    case when count(distinct visit_id) filter(where kind='click' and element_key in ('canal_lobo_banner_click','artigos_lobo_banner'))>=5 then count(*) filter(where kind='click' and element_key in ('canal_lobo_banner_click','artigos_lobo_banner')) end
  from events;
$$;
revoke all on function public.analytics_article_engagement_v1(timestamptz,timestamptz) from public,anon,authenticated;
grant execute on function public.analytics_article_engagement_v1(timestamptz,timestamptz) to service_role;
notify pgrst, 'reload schema';
commit;
