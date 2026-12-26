-- Non-destructive replacement: optional additional networks, automation, and sales
-- must not block a compliant manual pilot. Budget remains a required gate.
create or replace function public.affiliate_portal_step_dependencies(p_step text)
returns text[] language sql immutable set search_path='' as $$
 select case p_step
 when 's01' then array[]::text[] when 's02' then array['s01'] when 's03' then array['s02']
 when 's04' then array['s03'] when 's05' then array['s04'] when 's06' then array['s05']
 when 's07' then array['s04'] when 's08' then array['s05','s07']
 when 's09' then array['s04'] when 's10' then array['s07','s09']
 when 's11' then array['s03','s05','s07','s08','s09'] when 's12' then array['s11']
 when 's13' then array['s03','s11'] when 's14' then array['s11','s12']
 else null end;
$$;
revoke all on function public.affiliate_portal_step_dependencies(text) from public,anon,authenticated;
