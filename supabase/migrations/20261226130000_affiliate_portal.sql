-- REVIEW ONLY. Separate affiliate identities from Publisher staff; no existing data changes.
-- Run only after Publisher profile-provisioning hardening is verified.
do $$ begin
 if exists(select 1 from pg_catalog.pg_trigger where tgrelid='auth.users'::regclass and tgname='on_auth_user_created' and not tgisinternal) then
   raise exception 'Legacy Auth provisioning trigger must be removed first';
 end if;
end $$;
create table if not exists public.affiliate_portal_accounts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(trim(email)) and length(email) between 5 and 254),
  name text not null check(length(name) between 2 and 120),
  country text not null check(length(country) between 2 and 80),
  locale text not null check(length(locale) between 2 and 24),
  auth_user_id uuid unique references auth.users(id) on delete restrict,
  status text not null default 'pending' check(status in ('pending','approved','suspended','rejected')),
  kit_released boolean not null default false,
  created_by uuid not null references auth.users(id) on delete restrict,
  approved_by uuid references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  updated_at timestamptz not null default now(),
  check (status <> 'approved' or (approved_by is not null and approved_at is not null)),
  check (not kit_released or status = 'approved')
);
create table if not exists public.affiliate_portal_progress (
  account_id uuid not null references public.affiliate_portal_accounts(id) on delete restrict,
  step_id text not null check(step_id in ('s01','s02','s03','s04','s05','s06','s07','s08','s09','s10','s11','s12','s13','s14')),
  submitted_at timestamptz,
  verified_at timestamptz,
  verified_by uuid references auth.users(id) on delete restrict,
  updated_at timestamptz not null default now(),
  primary key(account_id,step_id),
  check ((verified_at is null and verified_by is null) or (submitted_at is not null and verified_at is not null and verified_by is not null))
);
create table if not exists public.affiliate_portal_events (
  id bigint generated always as identity primary key,
  account_id uuid not null references public.affiliate_portal_accounts(id) on delete restrict,
  actor_id uuid not null references auth.users(id) on delete restrict,
  action text not null,
  step_id text,
  created_at timestamptz not null default now()
);
alter table public.affiliate_portal_accounts enable row level security;
alter table public.affiliate_portal_progress enable row level security;
alter table public.affiliate_portal_events enable row level security;
revoke all on table public.affiliate_portal_accounts, public.affiliate_portal_progress, public.affiliate_portal_events from public, anon, authenticated;
-- No raw tables accessible from browser. User-facing RPCs expose only minimal fields.
grant select,insert,update on table public.affiliate_portal_accounts,public.affiliate_portal_progress to service_role;
grant select,insert on table public.affiliate_portal_events to service_role;
grant usage,select on sequence public.affiliate_portal_events_id_seq to service_role;

-- No role from user_metadata. Each internal operation requires actual Publisher admin.
create or replace function public.affiliate_portal_register(p_actor uuid,p_email text,p_name text,p_country text,p_locale text)
returns uuid language plpgsql security definer set search_path='' as $$
declare new_id uuid;
begin
  if not exists(select 1 from public.profiles where id=p_actor and role='admin') then raise exception 'denied' using errcode='42501'; end if;
  if exists(select 1 from public.profiles where lower(email)=lower(trim(p_email))) then raise exception 'staff identity is not an affiliate'; end if;
  insert into public.affiliate_portal_accounts(email,name,country,locale,created_by)
  values(lower(trim(p_email)),trim(p_name),trim(p_country),trim(p_locale),p_actor) returning id into new_id;
  insert into public.affiliate_portal_events(account_id,actor_id,action) values(new_id,p_actor,'registered_pending');
  return new_id;
end; $$;
revoke all on function public.affiliate_portal_register(uuid,text,text,text,text) from public,anon,authenticated;
grant execute on function public.affiliate_portal_register(uuid,text,text,text,text) to service_role;

create or replace function public.affiliate_portal_transition(p_actor uuid,p_id uuid,p_expected text,p_action text)
returns boolean language plpgsql security definer set search_path='' as $$
declare changed_id uuid;
begin
  if not exists(select 1 from public.profiles where id=p_actor and role='admin') then raise exception 'denied' using errcode='42501'; end if;
  if p_action='approve' and p_expected in ('pending','suspended') then
    update public.affiliate_portal_accounts set status='approved',approved_by=p_actor,approved_at=now(),kit_released=false,updated_at=now()
      where id=p_id and status=p_expected returning id into changed_id;
  elsif p_action='suspend' and p_expected='approved' then
    update public.affiliate_portal_accounts set status='suspended',kit_released=false,updated_at=now()
      where id=p_id and status=p_expected returning id into changed_id;
  elsif p_action='reject' and p_expected='pending' then
    update public.affiliate_portal_accounts set status='rejected',kit_released=false,updated_at=now()
      where id=p_id and status=p_expected returning id into changed_id;
  elsif p_action in ('release_kit','revoke_kit') and p_expected='approved' then
    update public.affiliate_portal_accounts set kit_released=(p_action='release_kit'),updated_at=now()
      where id=p_id and status='approved' and kit_released is distinct from (p_action='release_kit') returning id into changed_id;
  else return false; end if;
  if changed_id is null then return false; end if;
  insert into public.affiliate_portal_events(account_id,actor_id,action) values(changed_id,p_actor,p_action);
  return true;
end; $$;
revoke all on function public.affiliate_portal_transition(uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function public.affiliate_portal_transition(uuid,uuid,text,text) to service_role;

-- Binds the approved registration to the verified email of the current Auth identity.
-- Never accepts a client-supplied UID, email or account ID. Does not create profiles.
create or replace function public.affiliate_portal_claim()
returns boolean language plpgsql security definer set search_path='' as $$
declare identity uuid := auth.uid(); verified_email text; bound_id uuid;
begin
  if identity is null or exists(select 1 from public.profiles where id=identity) then return false; end if;
  select lower(trim(email)) into verified_email from auth.users where id=identity and email_confirmed_at is not null;
  if verified_email is null then return false; end if;
  select id into bound_id from public.affiliate_portal_accounts where auth_user_id=identity and email=verified_email and status='approved';
  if bound_id is not null then return true; end if;
  update public.affiliate_portal_accounts set auth_user_id=identity,updated_at=now()
    where status='approved' and email=verified_email and auth_user_id is null
      and not exists(select 1 from public.affiliate_portal_accounts where auth_user_id=identity)
      returning id into bound_id;
  if bound_id is null then return false; end if;
  insert into public.affiliate_portal_events(account_id,actor_id,action) values(bound_id,identity,'identity_bound');
  return true;
end; $$;
revoke all on function public.affiliate_portal_claim() from public,anon,authenticated;
grant execute on function public.affiliate_portal_claim() to authenticated;

-- Minimal projection, fail closed on missing/cancelled/mismatched identity.
create or replace function public.affiliate_portal_my_workspace()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare identity uuid := auth.uid(); a public.affiliate_portal_accounts%rowtype; steps jsonb;
begin
  if identity is null or exists(select 1 from public.profiles where id=identity) then return null; end if;
  select x.* into a from public.affiliate_portal_accounts x join auth.users u on u.id=x.auth_user_id
    where x.auth_user_id=identity and x.status='approved' and lower(trim(u.email))=x.email and u.email_confirmed_at is not null;
  if a.id is null then return null; end if;
  select coalesce(jsonb_agg(jsonb_build_object('step_id',step_id,'submitted_at',submitted_at,'verified_at',verified_at) order by step_id),'[]'::jsonb)
    into steps from public.affiliate_portal_progress where account_id=a.id;
  return jsonb_build_object('name',a.name,'country',a.country,'locale',a.locale,'kit_released',a.kit_released,'steps',steps);
end; $$;
revoke all on function public.affiliate_portal_my_workspace() from public,anon,authenticated;
grant execute on function public.affiliate_portal_my_workspace() to authenticated;

-- Database is source of truth for dependencies. Athlete cannot mark itself verified.
create or replace function public.affiliate_portal_step_dependencies(p_step text)
returns text[] language sql immutable set search_path='' as $$
 select case p_step
 when 's01' then array[]::text[] when 's02' then array['s01'] when 's03' then array['s02']
 when 's04' then array['s03'] when 's05' then array['s04'] when 's06' then array['s05']
 when 's07' then array['s04'] when 's08' then array['s05','s06','s07']
 when 's09' then array['s04'] when 's10' then array['s07','s09']
 when 's11' then array['s03','s05','s07','s08','s10'] when 's12' then array['s11']
 when 's13' then array['s03','s11'] when 's14' then array['s11','s12']
 else null end;
$$;
revoke all on function public.affiliate_portal_step_dependencies(text) from public,anon,authenticated;

create or replace function public.affiliate_portal_submit_step(p_step text)
returns boolean language plpgsql security definer set search_path='' as $$
declare identity uuid := auth.uid(); aid uuid; deps text[]; changed text;
begin
  if identity is null or exists(select 1 from public.profiles where id=identity) then return false; end if;
  deps:=public.affiliate_portal_step_dependencies(p_step);
  if deps is null then return false; end if;
  select x.id into aid from public.affiliate_portal_accounts x join auth.users u on u.id=x.auth_user_id
    where x.auth_user_id=identity and x.status='approved' and lower(trim(u.email))=x.email and u.email_confirmed_at is not null for update of x;
  if aid is null then return false; end if;
  if exists(select 1 from unnest(deps) d(step) where not exists(select 1 from public.affiliate_portal_progress p where p.account_id=aid and p.step_id=d.step and p.verified_at is not null)) then return false; end if;
  insert into public.affiliate_portal_progress(account_id,step_id,submitted_at) values(aid,p_step,now())
    on conflict(account_id,step_id) do update set submitted_at=now(),updated_at=now()
    where public.affiliate_portal_progress.submitted_at is null and public.affiliate_portal_progress.verified_at is null
    returning step_id into changed;
  if changed is null then return false; end if;
  insert into public.affiliate_portal_events(account_id,actor_id,action,step_id) values(aid,identity,'submitted',p_step);
  return true;
end; $$;
revoke all on function public.affiliate_portal_submit_step(text) from public,anon,authenticated;
grant execute on function public.affiliate_portal_submit_step(text) to authenticated;

create or replace function public.affiliate_portal_review_step(p_actor uuid,p_id uuid,p_step text,p_accept boolean)
returns boolean language plpgsql security definer set search_path='' as $$
declare changed text; deps text[];
begin
  if not exists(select 1 from public.profiles where id=p_actor and role='admin') then raise exception 'denied' using errcode='42501'; end if;
  if not exists(select 1 from public.affiliate_portal_accounts where id=p_id and status='approved') then return false; end if;
  perform 1 from public.affiliate_portal_accounts where id=p_id and status='approved' for update;
  if not found then return false; end if;
  deps:=public.affiliate_portal_step_dependencies(p_step);
  if deps is null then return false; end if;
  if p_accept and exists(select 1 from unnest(deps) d(step) where not exists(select 1 from public.affiliate_portal_progress p where p.account_id=p_id and p.step_id=d.step and p.verified_at is not null)) then return false; end if;
  update public.affiliate_portal_progress set verified_at=case when p_accept then now() else null end,verified_by=case when p_accept then p_actor else null end,submitted_at=case when p_accept then submitted_at else null end,updated_at=now()
   where account_id=p_id and step_id=p_step and submitted_at is not null and verified_at is null returning step_id into changed;
  if changed is null then return false; end if;
  insert into public.affiliate_portal_events(account_id,actor_id,action,step_id) values(p_id,p_actor,case when p_accept then 'step_verified' else 'step_returned' end,p_step);
  return true;
end; $$;
revoke all on function public.affiliate_portal_review_step(uuid,uuid,text,boolean) from public,anon,authenticated;
grant execute on function public.affiliate_portal_review_step(uuid,uuid,text,boolean) to service_role;

-- A private queue for support without email addresses, tokens, attachments or payment records in tickets.
create table if not exists public.affiliate_portal_tickets (
 id uuid primary key default gen_random_uuid(),
 account_id uuid not null references public.affiliate_portal_accounts(id) on delete restrict,
 category text not null check(category in ('cadastro','conteudo','integracao','recibo','comercial','seguranca','outro')),
 summary text not null check(length(summary) between 10 and 400),
 state text not null default 'open' check(state in ('open','triage','waiting_affiliate','resolved')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.affiliate_portal_tickets enable row level security;
revoke all on table public.affiliate_portal_tickets from public,anon,authenticated;
grant select,insert,update on table public.affiliate_portal_tickets to service_role;
create or replace function public.affiliate_portal_ticket(p_category text,p_summary text)
returns boolean language plpgsql security definer set search_path='' as $$
declare identity uuid:=auth.uid(); aid uuid;
begin
 if identity is null or exists(select 1 from public.profiles where id=identity) then return false; end if;
 if p_category not in ('cadastro','conteudo','integracao','recibo','comercial','seguranca','outro') or length(trim(p_summary)) not between 10 and 400 then return false; end if;
 select x.id into aid from public.affiliate_portal_accounts x join auth.users u on u.id=x.auth_user_id
 where x.auth_user_id=identity and x.status='approved' and lower(trim(u.email))=x.email and u.email_confirmed_at is not null for update of x;
 if aid is null then return false; end if;
 if (select count(*) from public.affiliate_portal_tickets where account_id=aid and state<>'resolved')>=5 then return false; end if;
 insert into public.affiliate_portal_tickets(account_id,category,summary) values(aid,p_category,trim(p_summary));
 insert into public.affiliate_portal_events(account_id,actor_id,action) values(aid,identity,'ticket_opened');
 return true;
end; $$;
revoke all on function public.affiliate_portal_ticket(text,text) from public,anon,authenticated;
grant execute on function public.affiliate_portal_ticket(text,text) to authenticated;
create or replace function public.affiliate_portal_my_tickets()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare identity uuid:=auth.uid(); aid uuid; tickets jsonb;
begin
 if identity is null or exists(select 1 from public.profiles where id=identity) then return null; end if;
 select x.id into aid from public.affiliate_portal_accounts x join auth.users u on u.id=x.auth_user_id
 where x.auth_user_id=identity and x.status='approved' and lower(trim(u.email))=x.email and u.email_confirmed_at is not null;
 if aid is null then return null; end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',id,'category',category,'summary',summary,'state',state,'created_at',created_at) order by created_at desc),'[]'::jsonb)
 into tickets from (select id,category,summary,state,created_at from public.affiliate_portal_tickets where account_id=aid order by created_at desc limit 50) t;
 return tickets;
end; $$;
revoke all on function public.affiliate_portal_my_tickets() from public,anon,authenticated;
grant execute on function public.affiliate_portal_my_tickets() to authenticated;

create or replace function public.affiliate_portal_review_ticket(p_actor uuid,p_id uuid,p_expected text,p_state text)
returns boolean language plpgsql security definer set search_path='' as $$
declare aid uuid;
begin
 if not exists(select 1 from public.profiles where id=p_actor and role='admin') then raise exception 'denied' using errcode='42501'; end if;
 if p_expected='resolved' or p_state not in ('triage','waiting_affiliate','resolved') or p_state=p_expected then return false; end if;
 update public.affiliate_portal_tickets set state=p_state,updated_at=now() where id=p_id and state=p_expected returning account_id into aid;
 if aid is null then return false; end if;
 insert into public.affiliate_portal_events(account_id,actor_id,action) values(aid,p_actor,'ticket_'||p_state);
 return true;
end; $$;
revoke all on function public.affiliate_portal_review_ticket(uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function public.affiliate_portal_review_ticket(uuid,uuid,text,text) to service_role;

-- Only public profile/channel links, no query strings, tokens, credentials, or private IDs.
create table if not exists public.affiliate_portal_networks (
 account_id uuid not null references public.affiliate_portal_accounts(id) on delete restrict,
 network text not null check(network in ('facebook','x','instagram','threads','youtube','binance','whatsapp_formiga','whatsapp_lobo')),
 public_url text not null check(length(public_url) between 10 and 240),
 updated_at timestamptz not null default now(),
 primary key(account_id,network)
);
alter table public.affiliate_portal_networks enable row level security;
revoke all on table public.affiliate_portal_networks from public,anon,authenticated;
grant select,insert,update on table public.affiliate_portal_networks to service_role;
create or replace function public.affiliate_portal_save_network(p_network text,p_url text)
returns boolean language plpgsql security definer set search_path='' as $$
declare identity uuid:=auth.uid(); aid uuid; is_valid boolean;
begin
 if identity is null or exists(select 1 from public.profiles where id=identity) then return false; end if;
 is_valid:=case p_network
 when 'facebook' then p_url ~ '^https://(www\.)?facebook\.com/[A-Za-z0-9._-]+/?$'
 when 'x' then p_url ~ '^https://(www\.)?x\.com/[A-Za-z0-9_]+/?$'
 when 'instagram' then p_url ~ '^https://(www\.)?instagram\.com/[A-Za-z0-9._]+/?$'
 when 'threads' then p_url ~ '^https://(www\.)?threads\.(com|net)/@[A-Za-z0-9._]+/?$'
 when 'youtube' then p_url ~ '^https://(www\.)?youtube\.com/(@[A-Za-z0-9._-]+|channel/[A-Za-z0-9_-]+)/?$'
 when 'binance' then p_url ~ '^https://(www\.)?binance\.com/([a-z]{2}/)?square/profile/[A-Za-z0-9._-]+/?$'
 when 'whatsapp_formiga' then p_url ~ '^https://(www\.)?whatsapp\.com/channel/[A-Za-z0-9]+/?$'
 when 'whatsapp_lobo' then p_url ~ '^https://(www\.)?whatsapp\.com/channel/[A-Za-z0-9]+/?$'
 else false end;
 if is_valid is distinct from true or length(p_url)>240 then return false; end if;
 select x.id into aid from public.affiliate_portal_accounts x join auth.users u on u.id=x.auth_user_id
 where x.auth_user_id=identity and x.status='approved' and lower(trim(u.email))=x.email and u.email_confirmed_at is not null for update of x;
 if aid is null then return false; end if;
 insert into public.affiliate_portal_networks(account_id,network,public_url) values(aid,p_network,p_url)
 on conflict(account_id,network) do update set public_url=excluded.public_url,updated_at=now();
 insert into public.affiliate_portal_events(account_id,actor_id,action) values(aid,identity,'network_self_reported');
 return true;
end; $$;
revoke all on function public.affiliate_portal_save_network(text,text) from public,anon,authenticated;
grant execute on function public.affiliate_portal_save_network(text,text) to authenticated;
create or replace function public.affiliate_portal_my_networks()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare identity uuid:=auth.uid(); aid uuid; result jsonb;
begin
 if identity is null or exists(select 1 from public.profiles where id=identity) then return null; end if;
 select x.id into aid from public.affiliate_portal_accounts x join auth.users u on u.id=x.auth_user_id
 where x.auth_user_id=identity and x.status='approved' and lower(trim(u.email))=x.email and u.email_confirmed_at is not null;
 if aid is null then return null; end if;
 select coalesce(jsonb_agg(jsonb_build_object('network',network,'public_url',public_url,'updated_at',updated_at) order by network),'[]'::jsonb) into result from public.affiliate_portal_networks where account_id=aid;
 return result;
end; $$;
revoke all on function public.affiliate_portal_my_networks() from public,anon,authenticated;
grant execute on function public.affiliate_portal_my_networks() to authenticated;
