-- Historical CSV snapshots only. Does not register, approve, pay, or link a portal account.
create table public.partners_lastlink_affiliate_batches(
 id bigint generated always as identity primary key,
 fingerprint text not null unique check(fingerprint ~ '^[a-f0-9]{64}$'),
 source_date date not null,
 row_count integer not null check(row_count between 1 and 3000),
 actor_id uuid not null references auth.users(id),
 imported_at timestamptz not null default clock_timestamp()
);
create table public.partners_lastlink_affiliate_records(
 batch_id bigint not null references public.partners_lastlink_affiliate_batches(id) on delete restrict,
 affiliate_ref text not null check(affiliate_ref ~ '^[a-f0-9]{64}$'),
 product text not null check(length(trim(product)) between 1 and 250),
 status text not null check(status in ('Ativo','Pendente','Inativo')),
 commission_bps integer not null check(commission_bps between 0 and 10000),
 created_at_source date not null,
 total_commission_cents bigint not null check(total_commission_cents>=0),
 sales_count integer not null check(sales_count between 0 and 10000000),
 primary key(batch_id,affiliate_ref,product)
);
alter table public.partners_lastlink_affiliate_batches enable row level security;
alter table public.partners_lastlink_affiliate_records enable row level security;
revoke all on public.partners_lastlink_affiliate_batches,public.partners_lastlink_affiliate_records from public,anon,authenticated;
grant select on public.partners_lastlink_affiliate_batches,public.partners_lastlink_affiliate_records to service_role;
create or replace function public.partners_import_lastlink_affiliates(p_actor uuid,p_fingerprint text,p_source_date date,p_rows jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare bid bigint; n integer;
begin
 if not exists(select 1 from public.profiles where id=p_actor and role='admin') then raise exception 'denied' using errcode='42501';end if;
 if p_source_date is null or p_source_date>current_date or p_fingerprint is null or p_fingerprint !~ '^[a-f0-9]{64}$' or jsonb_typeof(p_rows) is distinct from 'array' then raise exception 'invalid input';end if;
 n:=jsonb_array_length(p_rows);
 if n not between 1 and 3000 then raise exception 'invalid count';end if;
 if exists(select 1 from jsonb_array_elements(p_rows) v where jsonb_typeof(v) <> 'object' or (v - array['affiliate_ref','product','status','commission_bps','created_at_source','total_commission_cents','sales_count']::text[]) <> '{}'::jsonb) then raise exception 'unexpected fields';end if;
 insert into public.partners_lastlink_affiliate_batches(fingerprint,source_date,row_count,actor_id) values(p_fingerprint,p_source_date,n,p_actor) on conflict(fingerprint) do nothing returning id into bid;
 if bid is null then return jsonb_build_object('created',false,'count',0);end if;
 insert into public.partners_lastlink_affiliate_records(batch_id,affiliate_ref,product,status,commission_bps,created_at_source,total_commission_cents,sales_count)
 select bid,x.affiliate_ref,x.product,x.status,x.commission_bps,x.created_at_source,x.total_commission_cents,x.sales_count
 from jsonb_to_recordset(p_rows) as x(affiliate_ref text,product text,status text,commission_bps int,created_at_source date,total_commission_cents bigint,sales_count int);
 return jsonb_build_object('created',true,'count',n);
end;$$;
revoke all on function public.partners_import_lastlink_affiliates(uuid,text,date,jsonb) from public,anon,authenticated;
grant execute on function public.partners_import_lastlink_affiliates(uuid,text,date,jsonb) to service_role;
-- Defense in depth: historical tables remain intact, but cannot be read directly by the browser.
do $privacy$
declare t text;
begin
 foreach t in array array['partnership_lastlink_orders','partnership_lastlink_events','partnership_lastlink_changes','partnership_lastlink_findings','partnership_lastlink_sync_runs','partnership_lastlink_links'] loop
  if to_regclass(format('public.%I',t)) is not null then
   execute format('revoke all on public.%I from public, anon, authenticated',t);
  end if;
 end loop;
end;$privacy$;
