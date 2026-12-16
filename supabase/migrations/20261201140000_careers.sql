-- Portal de carreiras. Somente estruturas novas. Não altera tabelas existentes.

create table if not exists public.careers_departments (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  labels jsonb not null default '{}'::jsonb,
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.careers_countries (
  iso_code text primary key,
  name text not null,
  flag text,
  primary_language text,
  currency text,
  recruitment_enabled boolean not null default true,
  regional_owner_id uuid,
  is_special boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.careers_jobs (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  slug text not null unique,
  department_id uuid references public.careers_departments (id),
  status text not null default 'draft' check (status in ('draft','scheduled','published','paused','closed','archived')),
  work_mode text not null check (work_mode in ('onsite','hybrid','remote','remote_international')),
  employment_type text not null check (employment_type in ('full_time','part_time','contractor','internship','freelance','temporary')),
  seniority text not null check (seniority in ('intern','junior','mid','senior','specialist','coordinator','manager','director','executive')),
  city text,
  publish_at timestamptz,
  close_at timestamptz,
  featured boolean not null default false,
  salary_visible boolean not null default false,
  salary_min numeric,
  salary_max numeric,
  salary_currency text,
  original_locale text not null default 'pt',
  scope text not null default 'restricted' check (scope in ('global','restricted')),
  required_fields jsonb not null default '[]'::jsonb,
  custom_questions jsonb not null default '[]'::jsonb,
  process_steps jsonb not null default '[]'::jsonb,
  languages jsonb not null default '[]'::jsonb,
  owner_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.careers_job_translations (
  job_id uuid not null references public.careers_jobs (id) on delete cascade,
  locale text not null,
  title text not null,
  summary text not null default '',
  about text not null default '',
  responsibilities text not null default '',
  requirements text not null default '',
  nice_to_have text not null default '',
  benefits text not null default '',
  primary key (job_id, locale)
);

create table if not exists public.careers_job_countries (
  job_id uuid not null references public.careers_jobs (id) on delete cascade,
  iso_code text not null references public.careers_countries (iso_code),
  primary key (job_id, iso_code)
);

create table if not exists public.careers_candidates (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  residence_country text,
  city text,
  linkedin text,
  portfolio text,
  languages jsonb not null default '[]'::jsonb,
  experience text,
  salary_expectation text,
  salary_currency text,
  availability text,
  bio text,
  anonymized_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists careers_candidates_email_active_idx
  on public.careers_candidates (lower(email))
  where anonymized_at is null;

create table if not exists public.careers_applications (
  id uuid primary key default gen_random_uuid(),
  protocol text not null unique,
  job_id uuid not null references public.careers_jobs (id),
  candidate_id uuid not null references public.careers_candidates (id),
  stage text not null default 'received' check (stage in (
    'received','screening','analysis','shortlisted','interview_initial','interview_technical',
    'final_review','offer','hired','rejected','talent_pool'
  )),
  resume_path text,
  presentation text,
  privacy_accepted boolean not null default false,
  locale text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (job_id, candidate_id)
);

create table if not exists public.careers_application_answers (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.careers_applications (id) on delete cascade,
  question_id text not null,
  answer text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.careers_application_history (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.careers_applications (id) on delete cascade,
  from_stage text,
  to_stage text not null,
  actor_id uuid,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.careers_candidate_notes (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references public.careers_candidates (id) on delete cascade,
  application_id uuid references public.careers_applications (id) on delete set null,
  author_id uuid,
  body text not null,
  rating int,
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.careers_talent_pool (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  residence_country text,
  city text,
  linkedin text,
  portfolio text,
  languages jsonb not null default '[]'::jsonb,
  experience text,
  bio text,
  resume_path text,
  interests_countries text[] not null default '{}',
  interests_departments text[] not null default '{}',
  interests_modes text[] not null default '{}',
  talent_consent boolean not null default false,
  privacy_accepted boolean not null default false,
  locale text,
  created_at timestamptz not null default now()
);

create table if not exists public.careers_settings (
  id int primary key check (id = 1),
  retention_days int not null default 730,
  notify_email text,
  required_fields jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.careers_recruiters (
  user_id uuid primary key,
  created_at timestamptz not null default now()
);

create table if not exists public.careers_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  action text not null,
  entity text not null,
  entity_id text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists careers_jobs_status_idx on public.careers_jobs (status, publish_at desc);
create index if not exists careers_applications_stage_idx on public.careers_applications (stage, created_at desc);
create index if not exists careers_applications_job_idx on public.careers_applications (job_id);

insert into public.careers_departments (slug, name, labels, sort_order)
values
  ('business-development', 'Desenvolvimento de Negócios', '{"pt":"Desenvolvimento de Negócios"}'::jsonb, 1),
  ('sales', 'Comercial e Vendas', '{"pt":"Comercial e Vendas"}'::jsonb, 2),
  ('marketing', 'Marketing e Comunicação', '{"pt":"Marketing e Comunicação"}'::jsonb, 3),
  ('technology', 'Tecnologia e Desenvolvimento', '{"pt":"Tecnologia e Desenvolvimento"}'::jsonb, 4),
  ('market-analysis', 'Análise de Mercados', '{"pt":"Análise de Mercados"}'::jsonb, 5),
  ('financial-education', 'Educação Financeira', '{"pt":"Educação Financeira"}'::jsonb, 6),
  ('customer-support', 'Atendimento ao Cliente', '{"pt":"Atendimento ao Cliente"}'::jsonb, 7),
  ('operations', 'Operações', '{"pt":"Operações"}'::jsonb, 8),
  ('finance', 'Financeiro', '{"pt":"Financeiro"}'::jsonb, 9),
  ('people', 'Recursos Humanos', '{"pt":"Recursos Humanos"}'::jsonb, 10),
  ('compliance', 'Compliance e Jurídico', '{"pt":"Compliance e Jurídico"}'::jsonb, 11),
  ('partnerships', 'Parcerias Estratégicas', '{"pt":"Parcerias Estratégicas"}'::jsonb, 12),
  ('international-expansion', 'Expansão Internacional', '{"pt":"Expansão Internacional"}'::jsonb, 13),
  ('design-content', 'Design e Produção de Conteúdo', '{"pt":"Design e Produção de Conteúdo"}'::jsonb, 14)
on conflict (slug) do nothing;

insert into public.careers_countries (iso_code, name, flag, is_special, recruitment_enabled)
values
  ('GLOBAL', 'Global', '🌐', true, true),
  ('REMOTE', 'Remoto internacional', '✈', true, true)
on conflict (iso_code) do nothing;

insert into public.careers_settings (id, retention_days) values (1, 730) on conflict (id) do nothing;

alter table public.careers_departments enable row level security;
alter table public.careers_countries enable row level security;
alter table public.careers_jobs enable row level security;
alter table public.careers_job_translations enable row level security;
alter table public.careers_job_countries enable row level security;
alter table public.careers_candidates enable row level security;
alter table public.careers_applications enable row level security;
alter table public.careers_application_answers enable row level security;
alter table public.careers_application_history enable row level security;
alter table public.careers_candidate_notes enable row level security;
alter table public.careers_talent_pool enable row level security;
alter table public.careers_settings enable row level security;
alter table public.careers_recruiters enable row level security;
alter table public.careers_audit_logs enable row level security;

revoke all on public.careers_departments from anon, authenticated;
revoke all on public.careers_countries from anon, authenticated;
revoke all on public.careers_jobs from anon, authenticated;
revoke all on public.careers_job_translations from anon, authenticated;
revoke all on public.careers_job_countries from anon, authenticated;
revoke all on public.careers_candidates from anon, authenticated;
revoke all on public.careers_applications from anon, authenticated;
revoke all on public.careers_application_answers from anon, authenticated;
revoke all on public.careers_application_history from anon, authenticated;
revoke all on public.careers_candidate_notes from anon, authenticated;
revoke all on public.careers_talent_pool from anon, authenticated;
revoke all on public.careers_settings from anon, authenticated;
revoke all on public.careers_recruiters from anon, authenticated;
revoke all on public.careers_audit_logs from anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'careers-resumes',
  'careers-resumes',
  false,
  10485760,
  array['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
)
on conflict (id) do nothing;
