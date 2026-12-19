-- MANUAL PROVISIONING ONLY. Run in a separate Supabase staging first.
-- This file does not delete any rows or objects.
begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'publisher-manual-photo-staging', 'publisher-manual-photo-staging', false, 10485760,
  array['image/jpeg','image/png','image/webp','image/gif','image/avif']
)
on conflict (id) do nothing;

-- Existing permissive generic storage policies, if any, cannot grant direct access to this bucket.
drop policy if exists "Block manual staging photos from direct clients" on storage.objects;
create policy "Block manual staging photos from direct clients"
  on storage.objects as restrictive for all to anon, authenticated
  using (bucket_id <> 'publisher-manual-photo-staging')
  with check (bucket_id <> 'publisher-manual-photo-staging');

-- Read-only inventory. Do not use the result as authorization to delete a public image.
create or replace function public.inspect_publisher_public_photo_usage(photo_id uuid)
returns text[]
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  photo_path text;
  references_found text[] := array[]::text[];
begin
  select media.storage_path into strict photo_path from public.media where media.id = photo_id;
  if photo_path is null or length(photo_path) < 8 then
    raise exception 'Invalid public media path';
  end if;

  -- All article states and languages, including translated content and scheduled drafts.
  if exists (select 1 from public.articles a where strpos(to_jsonb(a)::text, photo_path) > 0) then
    references_found := array_append(references_found, 'artigos e traduções');
  end if;
  if exists (select 1 from public.article_revisions r where strpos(r.content::text, photo_path) > 0) then
    references_found := array_append(references_found, 'revisões');
  end if;
  if exists (select 1 from public.article_page_settings p where strpos(p.blocks::text, photo_path) > 0)
    or exists (select 1 from public.article_portal_banners b where strpos(to_jsonb(b)::text, photo_path) > 0)
    or exists (select 1 from public.article_featured_videos v where strpos(to_jsonb(v)::text, photo_path) > 0) then
    references_found := array_append(references_found, 'vitrine e banners');
  end if;
  if exists (select 1 from public.article_media_history h where strpos(h.snapshot::text, photo_path) > 0)
    or exists (select 1 from public.site_settings s where strpos(s.value::text, photo_path) > 0) then
    references_found := array_append(references_found, 'histórico ou configurações');
  end if;
  return references_found;
end;
$$;

revoke all on function public.inspect_publisher_public_photo_usage(uuid) from public, anon, authenticated;
grant execute on function public.inspect_publisher_public_photo_usage(uuid) to service_role;
commit;
