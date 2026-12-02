-- Portal editorial de artigos. Nao altera artigos publicados nem URLs.

create table if not exists public.article_featured_videos (
  id uuid primary key default gen_random_uuid(),
  language text not null,
  format text not null check (format in ('horizontal', 'vertical')),
  platform text not null default 'youtube',
  source_url text not null,
  embed_url text,
  title text not null,
  description text not null default '',
  thumbnail_url text,
  category text,
  duration_label text,
  published_on date,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  pinned boolean not null default false,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists article_featured_videos_one_active_pin
  on public.article_featured_videos (language, format)
  where pinned = true and status = 'published';

create table if not exists public.article_portal_banners (
  id uuid primary key default gen_random_uuid(),
  language text not null,
  internal_name text not null default 'Canal Nível Lobo',
  title text not null default '',
  subtitle text not null default '',
  extra text not null default '',
  cta text not null default '',
  href text not null default '',
  image_desktop text,
  image_mobile text,
  character_image text,
  background text not null default '#050505',
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  position text not null default 'lobo',
  starts_at timestamptz,
  ends_at timestamptz,
  open_new_tab boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.article_page_settings (
  language text primary key,
  blocks jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'published')),
  updated_at timestamptz not null default now()
);

create table if not exists public.article_media_events (
  id bigint generated always as identity primary key,
  language text,
  kind text not null,
  target_id text,
  path text,
  device text,
  created_at timestamptz not null default now()
);

create index if not exists article_media_events_created_idx
  on public.article_media_events (created_at desc);

create table if not exists public.article_media_history (
  id bigint generated always as identity primary key,
  entity text not null,
  entity_id text not null,
  action text not null,
  snapshot jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.article_featured_videos enable row level security;
alter table public.article_portal_banners enable row level security;
alter table public.article_page_settings enable row level security;
alter table public.article_media_events enable row level security;
alter table public.article_media_history enable row level security;

revoke all on public.article_featured_videos from anon, authenticated;
revoke all on public.article_portal_banners from anon, authenticated;
revoke all on public.article_page_settings from anon, authenticated;
revoke all on public.article_media_events from anon, authenticated;
revoke all on public.article_media_history from anon, authenticated;
