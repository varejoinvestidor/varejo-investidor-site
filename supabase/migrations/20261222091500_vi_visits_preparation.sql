-- Manual, staged only. Do not add to the automatic schema installer.
-- Introduces no collector and performs no UPDATE or backfill of legacy rows.
begin;
set local lock_timeout = '2s';

alter table public.site_analytics_events
  add column if not exists visit_id uuid,
  add column if not exists visit_country_code char(2),
  add column if not exists country_source text,
  add column if not exists utm_source text,
  add column if not exists utm_medium text,
  add column if not exists utm_campaign text;

-- Empty at launch; keeps the atomic first-touch check bounded as the new series grows.
create index if not exists site_analytics_events_v2_visit_page_idx
  on public.site_analytics_events (visit_id) where visit_id is not null and kind = 'page_view';

comment on column public.site_analytics_events.visit_id is
  'Optional v2 consented tab visit identifier; null for legacy browser observations.';
comment on column public.site_analytics_events.country_source is
  'V2 provenance: cdn network estimate, timezone/device inference, locale preference, unknown; null for legacy.';
comment on column public.site_analytics_events.visit_country_code is
  'Separate v2 country; do not coalesce with legacy country_code or backfill history.';

-- Nine reviewed public campaign codes only. No names or free-form tracking values.
create table if not exists public.site_analytics_utm_campaign_allowlist (
  slug text primary key check
    (length(slug) <= 48 and slug ~ '^[a-z]{2,24}([-_][a-z]{2,24}){0,3}$')
);
insert into public.site_analytics_utm_campaign_allowlist(slug)
values ('artigos'),('formacao'),('elite'),('select'),('private'),('mercado'),('educacao'),('canal-formiga'),('canal-lobo')
on conflict (slug) do nothing;
alter table public.site_analytics_utm_campaign_allowlist enable row level security;
revoke all on table public.site_analytics_utm_campaign_allowlist from public, anon, authenticated;
grant select on table public.site_analytics_utm_campaign_allowlist to service_role;

-- Separate RPC name; it cannot alter PostgREST dispatch to legacy overloaded signatures.
-- Not wired into the public route. Call only from an approved server-side pipeline.
create or replace function public.record_site_analytics_visit_v2(
  p_visit_id uuid,
  p_path_group text,
  p_country_code text default null,
  p_country_source text default 'unknown',
  p_utm_source text default null,
  p_utm_medium text default null,
  p_utm_campaign text default null,
  p_locale text default 'pt'
)
returns void
language plpgsql
security definer
set search_path = pg_catalog
as $v2$
declare
  v_code text := upper(trim(p_country_code));
  v_geo text := p_country_source;
  v_campaign text;
begin
  if p_visit_id is null or p_visit_id::text !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
    or p_path_group is null or p_path_group not in
      ('/','/artigos','/analise-de-mercado','/mercados','/formacao','/sinais','/canais-whatsapp','/select','/private','/servicos','/sobre','/idioma','/partners')
  then
    raise exception 'Invalid v2 visit identifier or route group' using errcode='22023';
  end if;
  if coalesce(v_geo, 'unknown') not in ('cdn','timezone','locale')
      or v_code is null or v_code !~ '^[A-Z]{2}$' or v_code in ('XX','ZZ') then
    v_geo := 'unknown';
    v_code := null;
  end if;

  if length(p_utm_campaign) <= 48 then
    select a.slug into v_campaign
    from public.site_analytics_utm_campaign_allowlist a
    where a.slug = p_utm_campaign and a.slug in ('artigos','formacao','elite','select','private','mercado','educacao','canal-formiga','canal-lobo');
  end if;

  -- One consented page view, without legacy session ID, full URL, raw referrer,
  -- title, IP, click labels or user/contact data.
  if p_locale is null or p_locale not in ('pt','en','es','fr','de','it','ar','fa','hi','ur','bn','tr','ru','id','vi','th','tl','zh','ja','ko','pl','he','uk','ms') then
    raise exception 'invalid v2 locale';
  end if;
  -- Serialize first-touch writes per ephemeral ID, including concurrent same-visit page views.
  perform pg_advisory_xact_lock(hashtextextended(p_visit_id::text, 1709));
  if exists (select 1 from public.site_analytics_events where visit_id=p_visit_id and kind='page_view') then
    p_utm_source := null; p_utm_medium := null; v_campaign := null;
  end if;
  insert into public.site_analytics_events
    (kind, path, locale, visit_id, visit_country_code, country_source, utm_source, utm_medium, utm_campaign)
  values (
    'page_view'::public.analytics_event_kind,
    p_path_group, p_locale, p_visit_id, v_code, v_geo,
    case when p_utm_source in ('facebook','threads','instagram','x','youtube','whatsapp','binance','linkedin','tiktok','newsletter') then p_utm_source end,
    case when p_utm_medium in ('social','paid_social','email','referral','video') then p_utm_medium end,
    v_campaign
  );
end;
$v2$;
revoke all on function public.record_site_analytics_visit_v2(uuid,text,text,text,text,text,text,text) from public, anon, authenticated;
grant execute on function public.record_site_analytics_visit_v2(uuid,text,text,text,text,text,text,text) to service_role;

create or replace function public.analytics_visit_summary_v2(p_from timestamptz,p_to timestamptz)
returns table (observed_visits bigint, tagged_page_views bigint, all_page_views bigint)
language sql stable security definer
set search_path = pg_catalog
as $v2$
  select nullif(count(distinct e.visit_id), 0)::bigint,
    count(*) filter (where e.visit_id is not null)::bigint,
    count(*)::bigint
  from public.site_analytics_events e
  where e.kind = 'page_view'::public.analytics_event_kind
    and e.occurred_at >= p_from and e.occurred_at < p_to;
$v2$;
revoke all on function public.analytics_visit_summary_v2(timestamptz,timestamptz) from public, anon, authenticated;
grant execute on function public.analytics_visit_summary_v2(timestamptz,timestamptz) to service_role;

notify pgrst, 'reload schema';
commit;

