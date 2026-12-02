create table if not exists public.institutional_faq_categories (
  id text primary key,
  product text not null,
  icon text not null default 'mark',
  position integer not null default 0,
  active boolean not null default true
);

create table if not exists public.institutional_faq_category_translations (
  category_id text not null references public.institutional_faq_categories(id),
  language text not null,
  name text not null,
  description text not null default '',
  primary key (category_id, language)
);

create table if not exists public.institutional_faq_questions (
  id uuid primary key default gen_random_uuid(),
  product text not null,
  slug text not null,
  category_id text not null,
  position integer not null default 0,
  priority boolean not null default false,
  sensitive boolean not null default false,
  status text not null default 'legal_review',
  editorial_status text not null default 'legal_review',
  publish_at timestamptz,
  keywords text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz,
  updated_by text,
  unique (product, slug)
);

create table if not exists public.institutional_faq_question_translations (
  question_id uuid not null references public.institutional_faq_questions(id) on delete cascade,
  language text not null,
  question text not null,
  answer text not null,
  status text not null default 'legal_review',
  needs_review boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (question_id, language),
  constraint institutional_faq_answer_length check (char_length(answer) <= 600)
);

create table if not exists public.institutional_faq_settings (
  product text primary key,
  search_enabled boolean not null default true,
  initial_count integer not null default 40,
  section_visible boolean not null default true,
  cta_url text,
  updated_at timestamptz not null default now()
);

create table if not exists public.institutional_faq_events (
  id bigint generated always as identity primary key,
  product text not null,
  kind text not null,
  question_slug text,
  category_id text,
  language text,
  query text,
  created_at timestamptz not null default now()
);

create table if not exists public.institutional_faq_history (
  id bigint generated always as identity primary key,
  question_id uuid,
  language text,
  snapshot jsonb not null,
  actor text,
  created_at timestamptz not null default now()
);

create table if not exists public.institutional_faq_audit_logs (
  id bigint generated always as identity primary key,
  product text not null,
  action text not null,
  actor text,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

insert into public.institutional_faq_settings (product)
values ('private')
on conflict (product) do nothing;

alter table public.institutional_faq_categories enable row level security;
alter table public.institutional_faq_category_translations enable row level security;
alter table public.institutional_faq_questions enable row level security;
alter table public.institutional_faq_question_translations enable row level security;
alter table public.institutional_faq_settings enable row level security;
alter table public.institutional_faq_events enable row level security;
alter table public.institutional_faq_history enable row level security;
alter table public.institutional_faq_audit_logs enable row level security;

revoke all on public.institutional_faq_categories from anon, authenticated;
revoke all on public.institutional_faq_category_translations from anon, authenticated;
revoke all on public.institutional_faq_questions from anon, authenticated;
revoke all on public.institutional_faq_question_translations from anon, authenticated;
revoke all on public.institutional_faq_settings from anon, authenticated;
revoke all on public.institutional_faq_events from anon, authenticated;
revoke all on public.institutional_faq_history from anon, authenticated;
revoke all on public.institutional_faq_audit_logs from anon, authenticated;
