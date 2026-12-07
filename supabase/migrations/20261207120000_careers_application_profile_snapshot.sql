-- Deploy this nullable, additive change before the new Careers application routes.
alter table public.careers_applications
  add column if not exists profile_snapshot jsonb;

comment on column public.careers_applications.profile_snapshot is
  'Private, unverified applicant details at submission. Anonymization must clear this snapshot.';

create or replace function public.careers_guard_active_candidate_snapshot()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.profile_snapshot is not null then
    -- Serialize insertion with anonymization of this candidate without exposing either record.
    perform 1 from public.careers_candidates
      where id = new.candidate_id and anonymized_at is null
      for share;
    if not found then
      raise exception 'Inactive candidate' using errcode = '23514';
    end if;
  end if;
  return new;
end;
$$;

revoke execute on function public.careers_guard_active_candidate_snapshot() from public, anon, authenticated;
grant execute on function public.careers_guard_active_candidate_snapshot() to service_role;

drop trigger if exists careers_guard_active_candidate_snapshot on public.careers_applications;
create trigger careers_guard_active_candidate_snapshot
  before insert on public.careers_applications
  for each row execute function public.careers_guard_active_candidate_snapshot();
