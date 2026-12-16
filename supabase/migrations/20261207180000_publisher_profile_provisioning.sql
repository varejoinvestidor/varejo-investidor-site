-- An Auth identity is not a Publisher user. All current publisher_role
-- values are staff roles. Treat no Publisher profile as the safe default,
-- and provision it only in the verified admin invitation/bootstrap paths.
-- This migration intentionally leaves existing accounts and profiles intact.
-- Deploy application changes that stop the general auto-repair first.

drop trigger if exists on_auth_user_created on auth.users;

-- Also neutralize the old implementation in case a legacy setup references it.
create or replace function public.handle_new_user ()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  return new;
end;
$$;

-- Role changes are still allowed for authenticated Publisher administrators
-- and for the backend service role used by trusted invite/bootstrap actions.
-- Never trust a role in the user's editable auth metadata.
create or replace function public.profiles_guard_role_escalation ()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role then
    if auth.role() = 'service_role' then
      return new;
    end if;
    if not coalesce(public.is_publisher_admin(), false) then
      raise exception 'only admin may change roles' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_role_escalation on public.profiles;

create trigger profiles_guard_role_escalation
before update of role on public.profiles
for each row
execute function public.profiles_guard_role_escalation ();
