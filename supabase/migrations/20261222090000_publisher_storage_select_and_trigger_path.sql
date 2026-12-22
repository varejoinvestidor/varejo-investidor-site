-- Keep the public object endpoint for covers; restrict Storage API object SELECT/list.
-- Existing policy required: fail closed if the reviewed baseline does not exist.
begin;
do $$
begin
  if exists (
    select 1 from pg_catalog.pg_policy
    where polrelid = 'storage.objects'::pg_catalog.regclass
      and polname = 'Public read publisher media'
  ) then
    alter policy "Public read publisher media" on storage.objects
      rename to "Staff read publisher media";
  end if;
end;
$$;
alter policy "Staff read publisher media" on storage.objects
  to authenticated
  using (bucket_id = 'publisher-media' and (select public.is_publisher_staff()));

-- Trigger body only assigns new.updated_at = now(); no other schema is needed.
alter function public.set_updated_at() set search_path = pg_catalog;
commit;
