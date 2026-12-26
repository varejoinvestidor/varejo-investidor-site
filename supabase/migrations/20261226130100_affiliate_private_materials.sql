-- Private material delivery only through an authorized application server.
-- Never reset an existing public bucket silently.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('partners-private','partners-private',false,20971520,array['application/pdf','application/zip','application/json'])
on conflict (id) do nothing;
do $$ begin
 if exists(select 1 from storage.buckets where id='partners-private' and public) then
  raise exception 'partners-private must not be public';
 end if;
end $$;
-- Restrictive even if a permissive legacy Storage policy is overly broad.
create policy "Partners materials inaccessible to browser roles"
on storage.objects as restrictive for all to anon,authenticated
using (bucket_id <> 'partners-private')
with check (bucket_id <> 'partners-private');
