-- Optional, aggregate article counts only through the consented server endpoint.
-- Existing function and historical counts are untouched.
revoke execute on function public.increment_article_views(uuid) from public, anon, authenticated;
grant execute on function public.increment_article_views(uuid) to service_role;
