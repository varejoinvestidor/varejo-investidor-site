-- Scope: existing server-only analytics RPCs. No rows changed, no RLS policy changed.
-- Callers in app/api/analytics/event/route.ts and src/analytics/admin/queries.ts
-- already use createPublisherServiceClient(). Do not apply the old admin-guard
-- migration wholesale: a service-role server call has no human auth.uid().
BEGIN;
DO $migration$
DECLARE
  target_names constant text[] := ARRAY['analytics_by_country','analytics_by_locale','analytics_by_region',
    'analytics_summary','analytics_timeseries','analytics_top_clicks','analytics_top_paths',
    'record_site_analytics_event'];
  name text;
  f record;
  checked integer := 0;
BEGIN
  -- Fail closed and rollback if the required scope is unlike the inspected deployment.
  FOREACH name IN ARRAY target_names LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid=p.pronamespace
                   WHERE n.nspname='public' AND p.proname=name AND p.prokind='f') THEN
      RAISE EXCEPTION 'Expected analytics RPC not found: %', name;
    END IF;
  END LOOP;
  FOR f IN
    SELECT p.oid, n.nspname, p.proname, pg_catalog.pg_get_function_identity_arguments(p.oid) AS args
    FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid=p.pronamespace
    WHERE n.nspname='public' AND p.proname = ANY(target_names) AND p.prokind='f'
    ORDER BY p.proname,p.oid
  LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION %I.%I(%s) FROM PUBLIC, anon, authenticated',f.nspname,f.proname,f.args);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %I.%I(%s) TO service_role',f.nspname,f.proname,f.args);
    IF pg_catalog.has_function_privilege('anon',f.oid,'EXECUTE')
       OR pg_catalog.has_function_privilege('authenticated',f.oid,'EXECUTE')
       OR NOT pg_catalog.has_function_privilege('service_role',f.oid,'EXECUTE') THEN
      RAISE EXCEPTION 'Effective grant check failed for % (%)',f.proname,f.args;
    END IF;
    checked := checked + 1;
  END LOOP;
  RAISE NOTICE 'Restricted % server-only analytics function signatures',checked;
END
$migration$;
-- Preserve compatibility when historical install created the human-admin guard. Caller role is set by PostgREST, not by arbitrary request JWT metadata.
create or replace function public.require_publisher_admin()
returns void
language plpgsql stable security definer
set search_path = pg_catalog
as $$
begin
  if pg_catalog.current_setting('role', true) = 'service_role'
     or session_user = 'service_role' then
    return;
  end if;
  if not public.is_publisher_admin() then
    raise exception 'insufficient_privilege' using errcode = '42501';
  end if;
end;
$$;
-- Keep the owner's nested access. No client may call the helper directly.
revoke execute on function public.require_publisher_admin() from public, anon, authenticated;

NOTIFY pgrst, 'reload schema';
COMMIT;
