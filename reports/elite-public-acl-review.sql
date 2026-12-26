-- REVIEW ONLY: coordinated rollout AFTER server reader with service role
-- is deployed and confirmed; never apply as an isolated production action.
begin;
set local lock_timeout = '2s';
alter table public.elite_operations enable row level security;
drop policy if exists "Public read elite operations" on public.elite_operations;
-- Authenticated staff retain the existing is_elite_editor policy.
revoke select on table public.elite_operations from public, anon;
grant select on table public.elite_operations to authenticated, service_role;
-- This index corresponds to the exact source-read predicate and order.
create index if not exists elite_operations_public_sort_idx
  on public.elite_operations (sort_order asc, updated_at desc, id asc)
  where show_public is true;
notify pgrst, 'reload schema';
commit;
