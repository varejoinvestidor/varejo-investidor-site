-- Extensão da integração Lastlink. Não apaga pedidos já gravados.
-- Aplicar depois de 20261124143000_partnership.sql.

create table if not exists public.partnership_lastlink_events (
  id uuid primary key default gen_random_uuid(),
  external_id text not null unique,
  payload jsonb not null,
  received_at timestamptz not null default now()
);

create table if not exists public.partnership_lastlink_orders (
  id uuid primary key default gen_random_uuid(),
  external_id text not null unique,
  product text,
  buyer text,
  affiliate_code text,
  leader_code text,
  language text,
  country text,
  campaign text,
  ordered_at timestamptz,
  gross_amount numeric,
  fees numeric,
  payment_status text,
  refunded boolean not null default false,
  chargeback boolean not null default false,
  renewal boolean not null default false,
  raw jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.partnership_lastlink_events
  add column if not exists event_name text,
  add column if not exists charge_external_id text,
  add column if not exists process_status text not null default 'received',
  add column if not exists attempts integer not null default 0,
  add column if not exists last_error text,
  add column if not exists source_created_at timestamptz;

alter table public.partnership_lastlink_orders
  add column if not exists payment_id text,
  add column if not exists order_id text,
  add column if not exists product_id text,
  add column if not exists buyer_id text,
  add column if not exists buyer_email text,
  add column if not exists paid_at timestamptz,
  add column if not exists paid_amount numeric,
  add column if not exists currency text,
  add column if not exists payment_method text,
  add column if not exists installments integer,
  add column if not exists recurrence text,
  add column if not exists renewal_number integer,
  add column if not exists affiliate_id text,
  add column if not exists affiliate_name text,
  add column if not exists affiliate_email text,
  add column if not exists commission_percent numeric,
  add column if not exists affiliate_commission numeric,
  add column if not exists coproducer_commission numeric,
  add column if not exists creator_commission numeric,
  add column if not exists platform_fee numeric,
  add column if not exists net_amount numeric,
  add column if not exists refund_amount numeric,
  add column if not exists chargeback_amount numeric,
  add column if not exists received_amount numeric,
  add column if not exists coproducers jsonb,
  add column if not exists commissions jsonb,
  add column if not exists utm_source text,
  add column if not exists utm_medium text,
  add column if not exists utm_campaign text,
  add column if not exists utm_term text,
  add column if not exists utm_content text,
  add column if not exists src text,
  add column if not exists sck text,
  add column if not exists vtid text,
  add column if not exists status_raw text,
  add column if not exists partner_id uuid,
  add column if not exists leader_id uuid,
  add column if not exists suggested_leader_id uuid,
  add column if not exists link_status text not null default 'unlinked',
  add column if not exists source text,
  add column if not exists is_test boolean not null default false,
  add column if not exists event_at timestamptz,
  add column if not exists fields_present text[] not null default '{}',
  add column if not exists updated_at timestamptz not null default now();

do $$
begin
  if to_regclass('public.partnership_partners') is not null then
    begin
      alter table public.partnership_lastlink_orders
        add constraint partnership_lastlink_orders_partner_id_fkey
        foreign key (partner_id) references public.partnership_partners (id) on delete set null;
    exception when duplicate_object then null;
    end;
    begin
      alter table public.partnership_lastlink_orders
        add constraint partnership_lastlink_orders_leader_id_fkey
        foreign key (leader_id) references public.partnership_partners (id) on delete set null;
    exception when duplicate_object then null;
    end;
  end if;
end $$;

create table if not exists public.partnership_lastlink_sync_runs (
  id uuid primary key default gen_random_uuid(),
  mode text not null,
  status text not null,
  imported integer not null default 0,
  updated integer not null default 0,
  errors integer not null default 0,
  error_detail text,
  date_from date,
  date_to date,
  response_shape jsonb not null default '{}'::jsonb,
  actor_id uuid,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

create table if not exists public.partnership_lastlink_changes (
  id uuid primary key default gen_random_uuid(),
  external_id text not null,
  field text not null,
  previous text,
  next text,
  source text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.partnership_lastlink_findings (
  id uuid primary key default gen_random_uuid(),
  external_id text,
  kind text not null,
  detail text,
  created_at timestamptz not null default now()
);

create table if not exists public.partnership_lastlink_links (
  id uuid primary key default gen_random_uuid(),
  lastlink_affiliate_id text not null unique,
  partner_id uuid,
  note text,
  actor_id uuid,
  created_at timestamptz not null default now()
);

create index if not exists partnership_lastlink_orders_ordered_at_idx
  on public.partnership_lastlink_orders (ordered_at desc);
create index if not exists partnership_lastlink_events_charge_idx
  on public.partnership_lastlink_events (charge_external_id);

alter table public.partnership_lastlink_events enable row level security;
alter table public.partnership_lastlink_orders enable row level security;
alter table public.partnership_lastlink_sync_runs enable row level security;
alter table public.partnership_lastlink_changes enable row level security;
alter table public.partnership_lastlink_findings enable row level security;
alter table public.partnership_lastlink_links enable row level security;
