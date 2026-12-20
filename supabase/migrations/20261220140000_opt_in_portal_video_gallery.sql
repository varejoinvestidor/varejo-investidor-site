-- Existing and previously pinned records remain excluded until explicitly curated.
alter table public.article_featured_videos
  add column if not exists show_in_gallery boolean not null default false;

create index if not exists article_featured_videos_gallery_lookup
  on public.article_featured_videos (language, format, published_on desc, id)
  where status = 'published' and pinned = false and show_in_gallery = true;
