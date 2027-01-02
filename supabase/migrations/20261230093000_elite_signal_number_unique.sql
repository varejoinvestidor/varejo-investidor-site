-- Official signal identifiers are globally unique, but unnumbered verified
-- broker positions remain legitimate records pending identification.
begin;
set local lock_timeout = '3s';
do $$ begin
  if exists (select 1 from public.elite_operations where signal_number is not null group by signal_number having count(*) > 1) then
    raise exception 'Duplicate official numbers: review before creating constraint';
  end if;
end $$;
create unique index if not exists elite_operations_unique_signal_number
  on public.elite_operations(signal_number) where signal_number is not null;
commit;
