-- Elite: operational access register. No full phone, names, emails, customer IDs or payment data.
-- This migration has no automatic removal, deletion, payment or provider-side effect.
create table public.elite_access_registry (
  id uuid primary key default gen_random_uuid(),
  phone_last4 text not null check (phone_last4 ~ '^[0-9]{4}$'),
  locale text not null check (locale in ('pt','en','es','fr','de','it','ar','fa','hi','ur','bn','tr','ru','id','vi','th','tl','zh','ja','ko','pl','he','uk','ms')),
  provider text not null check (provider in ('lastlink','stripe')),
  expires_on date,
  review_state text not null default 'conferir' check (review_state in ('conferir','ativo_confirmado','retirada_a_confirmar','retirada_confirmada')),
  checked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (review_state = 'conferir' or (expires_on is not null and checked_at is not null))
);
alter table public.elite_access_registry enable row level security;
revoke all on public.elite_access_registry from public, anon, authenticated;
grant select, insert, update on public.elite_access_registry to authenticated;
create policy elite_access_read_admin on public.elite_access_registry for select to authenticated using ((select public.is_publisher_admin()));
create policy elite_access_insert_admin on public.elite_access_registry for insert to authenticated with check ((select public.is_publisher_admin()));
create policy elite_access_update_admin on public.elite_access_registry for update to authenticated using ((select public.is_publisher_admin())) with check ((select public.is_publisher_admin()));
create index elite_access_due_idx on public.elite_access_registry(expires_on,locale,provider);
-- Last four digits are NOT a unique identifier. No unique constraint, matching or automatic removal by suffix.
