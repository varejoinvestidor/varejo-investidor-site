-- Keep SEO lastmod/editorial revisions independent of consented analytics counters.
-- This does not change historical timestamps or any row during migration.
create or replace function public.set_publisher_article_editorial_timestamp()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  candidate public.articles%rowtype;
begin
  candidate := new;
  candidate.view_count := old.view_count;
  candidate.updated_at := old.updated_at;
  if candidate is not distinct from old then
    new.updated_at := old.updated_at;
  else
    new.updated_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists articles_updated_at on public.articles;
create trigger articles_updated_at
before update on public.articles
for each row execute function public.set_publisher_article_editorial_timestamp();
