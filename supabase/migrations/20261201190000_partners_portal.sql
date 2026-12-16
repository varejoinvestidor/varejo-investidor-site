-- Estruturas do portal Partners. Nao apaga partner_interest nem partnership_*.

create table if not exists public.partners_settings (
  id integer primary key default 1 check (id = 1),
  affiliate_percent numeric not null default 40,
  leader_percent numeric not null default 20,
  house_percent numeric not null default 40,
  equity_percent numeric not null default 20,
  equity_section_public boolean not null default true,
  equity_simulator_public boolean not null default false,
  updated_at timestamptz not null default now(),
  constraint partners_settings_commercial_100 check (affiliate_percent + leader_percent + house_percent = 100)
);

insert into public.partners_settings (id) values (1) on conflict (id) do nothing;

create table if not exists public.partners_commission_rules (
  id bigint generated always as identity primary key,
  affiliate_percent numeric not null,
  leader_percent numeric not null,
  house_percent numeric not null,
  note text,
  created_at timestamptz not null default now()
);

insert into public.partners_commission_rules (affiliate_percent, leader_percent, house_percent, note)
select 40, 20, 40, 'Regra inicial publicada no portal.'
where not exists (select 1 from public.partners_commission_rules);

create table if not exists public.partners_page_content (
  language text primary key,
  hero_title text,
  hero_subtitle text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  updated_at timestamptz not null default now()
);

create table if not exists public.partners_faq (
  id bigint generated always as identity primary key,
  language text not null,
  question text not null,
  answer text not null,
  position integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  updated_at timestamptz not null default now()
);

create table if not exists public.partners_markets (
  country_code text primary key,
  status text not null default 'interest' check (status in ('active', 'developing', 'interest')),
  note text,
  updated_at timestamptz not null default now()
);

create table if not exists public.partners_corporate_entities (
  id integer primary key default 1 check (id = 1),
  legal_name text not null default 'Sociedade independente',
  registration_id text,
  stake_percent numeric not null default 20,
  status text not null default 'structuring',
  notes text,
  updated_at timestamptz not null default now()
);

insert into public.partners_corporate_entities (id) values (1) on conflict (id) do nothing;

create table if not exists public.partners_corporate_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  stake_percent numeric not null check (stake_percent >= 0 and stake_percent <= 100),
  joined_on date,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.partners_audit_logs (
  id bigint generated always as identity primary key,
  entity text not null,
  action text not null,
  snapshot jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.partner_interest (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('affiliate', 'leader', 'economic', 'office', 'analyst')),
  name text not null,
  email text not null,
  country text,
  city text,
  language text,
  consent boolean not null default false,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.partner_interest add column if not exists status text not null default 'received';
alter table public.partner_interest add column if not exists whatsapp text;
alter table public.partner_interest enable row level security;

alter table public.partners_settings enable row level security;
alter table public.partners_commission_rules enable row level security;
alter table public.partners_page_content enable row level security;
alter table public.partners_faq enable row level security;
alter table public.partners_markets enable row level security;
alter table public.partners_corporate_entities enable row level security;
alter table public.partners_corporate_members enable row level security;
alter table public.partners_audit_logs enable row level security;

revoke all on public.partners_settings from anon, authenticated;
revoke all on public.partners_commission_rules from anon, authenticated;
revoke all on public.partners_page_content from anon, authenticated;
revoke all on public.partners_faq from anon, authenticated;
revoke all on public.partners_markets from anon, authenticated;
revoke all on public.partners_corporate_entities from anon, authenticated;
revoke all on public.partners_corporate_members from anon, authenticated;
revoke all on public.partners_audit_logs from anon, authenticated;
