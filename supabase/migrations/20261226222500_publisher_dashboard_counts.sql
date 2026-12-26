-- Review separately before any production application. Pure read aggregation under caller RLS.
-- No writes, timestamp changes, or privileges to anonymous/public callers.
create or replace function public.publisher_dashboard_counts()
returns table (published bigint, draft bigint, review bigint, scheduled bigint, views bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    count(*) filter (where a.status = 'published'),
    count(*) filter (where a.status = 'draft'),
    count(*) filter (where a.status = 'review'),
    count(*) filter (where a.status = 'scheduled'),
    coalesce(sum(a.view_count), 0)::bigint
  from public.articles as a
  where public.is_publisher_staff()
  having public.is_publisher_staff();
$$;
revoke all on function public.publisher_dashboard_counts() from public, anon;
grant execute on function public.publisher_dashboard_counts() to authenticated;

-- Existing admin report endpoint is service-role-only; this aggregate does not grant row access.
create or replace function public.publisher_article_media_counts(
  p_since timestamptz, p_language text default null, p_device text default null
)
returns table (banner_impression bigint, banner_click bigint, play_click bigint, video_impression bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    count(*) filter (where e.kind = 'banner_impression'),
    count(*) filter (where e.kind = 'banner_click'),
    count(*) filter (where e.kind = 'play_click'),
    count(*) filter (where e.kind = 'video_impression')
  from public.article_media_events as e
  where p_since is not null
    and e.created_at >= p_since
    and (p_language is null or e.language = p_language)
    and (p_device is null or e.device = p_device);
$$;
revoke all on function public.publisher_article_media_counts(timestamptz, text, text) from public, anon, authenticated;
grant execute on function public.publisher_article_media_counts(timestamptz, text, text) to service_role;
