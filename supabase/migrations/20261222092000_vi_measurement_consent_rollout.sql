-- Apply only after staged 20261222091500 and the standalone service ACL migration.
-- No backfill; prepared views cannot expose person-level identifiers.
begin;
set local lock_timeout='2s';

create or replace function public.record_site_analytics_action_v2(p_visit_id uuid,p_path_group text,p_action text)
returns void
language plpgsql security definer
set search_path=pg_catalog
as $v2$
begin
  if p_visit_id is null or p_visit_id::text !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
    or p_path_group is null or p_path_group not in
      ('/','/artigos','/analise-de-mercado','/mercados','/formacao','/sinais','/canais-whatsapp','/select','/private','/servicos','/sobre','/idioma','/partners')
    or p_action is null or p_action not in
      ('canal_formiga_banner_click','canal_lobo_banner_click','canal_elite_banner_click','select_banner_click','private_banner_click',
       'binance_banner_click','base_educacional_banner_click','artigos_lobo_banner','select_faq_conversation_click','select_faq_structure_click','private_faq_analysis_click','private_faq_team_click','support_harpia_click','artigos_video_play','artigos_video_external')
  then raise exception 'Invalid v2 action' using errcode='22023';
  end if;
  insert into public.site_analytics_events(kind,path,element_key,visit_id)
  values ('click'::public.analytics_event_kind,p_path_group,p_action,p_visit_id);
end;
$v2$;
revoke all on function public.record_site_analytics_action_v2(uuid,text,text) from public,anon,authenticated;
grant execute on function public.record_site_analytics_action_v2(uuid,text,text) to service_role;

create or replace function public.analytics_visit_breakdown_v2(p_from timestamptz,p_to timestamptz)
returns jsonb
language sql stable security definer
set search_path=pg_catalog
as $v2$
  with events as materialized (
    select kind,visit_id,locale,country_source,visit_country_code,utm_source,utm_medium,utm_campaign,element_key
    from public.site_analytics_events
    where p_to > p_from and p_to-p_from <= interval '90 days'
      and occurred_at >= p_from and occurred_at < p_to and visit_id is not null
  ),
  by_country as (
    select visit_country_code country_code, country_source provenance,count(distinct visit_id)::bigint observed_visits
    from events where kind='page_view'::public.analytics_event_kind
    group by visit_country_code,country_source having count(distinct visit_id)>=5
    order by observed_visits desc,provenance,country_code limit 20
  ),
  by_locale as (
    select locale,count(distinct visit_id)::bigint observed_visits
    from events where kind='page_view' and locale in ('pt','en','es','fr','de','it','ar','fa','hi','ur','bn','tr','ru','id','vi','th','tl','zh','ja','ko','pl','he','uk','ms')
    group by locale having count(distinct visit_id)>=5
    order by observed_visits desc,locale limit 24
  ),
  by_utm as (
    select utm_source,utm_medium,utm_campaign,count(distinct visit_id)::bigint observed_visits
    from events where kind='page_view'::public.analytics_event_kind
      and (utm_source is not null or utm_medium is not null or utm_campaign is not null)
    group by utm_source,utm_medium,utm_campaign having count(distinct visit_id)>=5
    order by observed_visits desc,utm_source,utm_medium,utm_campaign limit 20
  ),
  by_cta as (
    select element_key action,count(*)::bigint clicks,count(distinct visit_id)::bigint observed_visits
    from events where kind='click'::public.analytics_event_kind
    group by element_key having count(distinct visit_id)>=5
    order by clicks desc,action limit 20
  )
  select jsonb_build_object(
    'countries',coalesce((select jsonb_agg(c order by observed_visits desc,provenance,country_code) from by_country c),'[]'::jsonb),
    'locales',coalesce((select jsonb_agg(l order by observed_visits desc,locale) from by_locale l),'[]'::jsonb),
    'utms',coalesce((select jsonb_agg(u order by observed_visits desc,utm_source,utm_medium,utm_campaign) from by_utm u),'[]'::jsonb),
    'actions',coalesce((select jsonb_agg(a order by clicks desc,action) from by_cta a),'[]'::jsonb)
  );
$v2$;
revoke all on function public.analytics_visit_breakdown_v2(timestamptz,timestamptz) from public,anon,authenticated;
grant execute on function public.analytics_visit_breakdown_v2(timestamptz,timestamptz) to service_role;

-- Capability only: this package never schedules deletion. Authorize, verify and monitor separate retention job.
-- Hard-coded age and bounded batch protect unrelated legacy/history from a caller's input.
create or replace function public.prune_site_analytics_v2_90d()
returns bigint
language sql security definer
set search_path=pg_catalog
as $v2$
  with candidates as (
    select id from public.site_analytics_events
    where visit_id is not null and occurred_at < now()-interval '90 days'
    order by occurred_at,id limit 5000 for update skip locked
  ),
  removed as (
    delete from public.site_analytics_events e using candidates c
    where e.id=c.id and e.visit_id is not null
    returning 1
  )
  select count(*)::bigint from removed;
$v2$;
revoke all on function public.prune_site_analytics_v2_90d() from public,anon,authenticated;
grant execute on function public.prune_site_analytics_v2_90d() to service_role;
notify pgrst, 'reload schema';
commit;

