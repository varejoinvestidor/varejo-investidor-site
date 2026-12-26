-- Isolated affiliate performance reports. No automatic attribution, commissions or payouts.
create table public.affiliate_portal_network_metrics (
 id uuid primary key default gen_random_uuid(),
 account_id uuid not null references public.affiliate_portal_accounts(id) on delete restrict,
 network text not null check(network in ('facebook','x','instagram','threads','youtube','binance','whatsapp_formiga','whatsapp_lobo')),
 profile_url text not null check(length(profile_url) between 10 and 240),
 period date not null check(extract(day from period)=1),
 followers integer not null check(followers between 0 and 1000000000),
 views integer check(views between 0 and 1000000000),
 external_interactions integer check(external_interactions between 0 and 1000000000),
 posts integer check(posts between 0 and 1000000),
 qualified_entries integer check(qualified_entries between 0 and 1000000000),
 review_state text not null default 'reported' check(review_state in ('reported','verified','returned')),
 verified_at timestamptz, verified_by uuid references auth.users(id) on delete restrict,
 updated_at timestamptz not null default clock_timestamp(),
 unique(account_id,network,period),
 check ((review_state='verified')=(verified_at is not null and verified_by is not null)),
 foreign key(account_id,network) references public.affiliate_portal_networks(account_id,network) on delete restrict
);
create table public.affiliate_portal_sales_metrics (
 id uuid primary key default gen_random_uuid(),
 account_id uuid not null references public.affiliate_portal_accounts(id) on delete restrict,
 period date not null check(extract(day from period)=1),
 currency text not null check(currency in ('USD','BRL')),
 plan text not null check(plan in ('monthly','quarterly','semiannual','annual')),
 initial_sales integer not null check(initial_sales between 0 and 1000000),
 renewals integer not null check(renewals between 0 and 1000000),
 eligible_base_cents bigint check(eligible_base_cents between 0 and 1000000000000),
 paid_commission_cents bigint check(paid_commission_cents between 0 and 1000000000000),
 review_state text not null default 'reported' check(review_state in ('reported','verified','returned')),
 verified_at timestamptz, verified_by uuid references auth.users(id) on delete restrict,
 updated_at timestamptz not null default clock_timestamp(),
 unique(account_id,period,currency,plan),
 check ((review_state='verified')=(verified_at is not null and verified_by is not null))
);
alter table public.affiliate_portal_network_metrics enable row level security;
alter table public.affiliate_portal_sales_metrics enable row level security;
revoke all on public.affiliate_portal_network_metrics,public.affiliate_portal_sales_metrics from public,anon,authenticated;
grant select,insert,update on public.affiliate_portal_network_metrics,public.affiliate_portal_sales_metrics to service_role;
create index affiliate_network_metrics_review_idx on public.affiliate_portal_network_metrics(account_id,review_state,period);
create index affiliate_sales_metrics_review_idx on public.affiliate_portal_sales_metrics(account_id,review_state,period);

-- All writes lock the approved account first; no client-supplied account ID.
create function public.affiliate_portal_report_network(p_network text,p_period date,p_followers integer,p_views integer,p_external_interactions integer,p_posts integer,p_qualified_entries integer)
returns boolean language plpgsql security definer set search_path='' as $$
declare identity uuid:=auth.uid(); aid uuid; profile_url_snapshot text;
begin
 if identity is null or exists(select 1 from public.profiles where id=identity) or p_period is null or extract(day from p_period)<>1 or p_period>current_date or p_period<(date_trunc('month',current_date)-interval '23 months')::date then return false; end if;
 select x.id into aid from public.affiliate_portal_accounts x join auth.users u on u.id=x.auth_user_id
 where x.auth_user_id=identity and x.status='approved' and lower(trim(u.email))=x.email and u.email_confirmed_at is not null for update of x;
 if aid is null then return false; end if;
 select public_url into profile_url_snapshot from public.affiliate_portal_networks where account_id=aid and network=p_network;
 if profile_url_snapshot is null then return false; end if;
 insert into public.affiliate_portal_network_metrics(account_id,network,profile_url,period,followers,views,external_interactions,posts,qualified_entries)
 values(aid,p_network,profile_url_snapshot,p_period,p_followers,p_views,p_external_interactions,p_posts,p_qualified_entries)
 on conflict(account_id,network,period) do update set profile_url=excluded.profile_url,followers=excluded.followers,views=excluded.views,external_interactions=excluded.external_interactions,posts=excluded.posts,qualified_entries=excluded.qualified_entries,review_state='reported',verified_at=null,verified_by=null,updated_at=clock_timestamp()
 where (public.affiliate_portal_network_metrics.profile_url,public.affiliate_portal_network_metrics.followers,public.affiliate_portal_network_metrics.views,public.affiliate_portal_network_metrics.external_interactions,public.affiliate_portal_network_metrics.posts,public.affiliate_portal_network_metrics.qualified_entries) is distinct from (excluded.profile_url,excluded.followers,excluded.views,excluded.external_interactions,excluded.posts,excluded.qualified_entries)
 or public.affiliate_portal_network_metrics.review_state='returned';
 if found then insert into public.affiliate_portal_events(account_id,actor_id,action) values(aid,identity,'network_metrics_reported'); end if;
 return true;
end;$$;
revoke all on function public.affiliate_portal_report_network(text,date,integer,integer,integer,integer,integer) from public,anon,authenticated;
grant execute on function public.affiliate_portal_report_network(text,date,integer,integer,integer,integer,integer) to authenticated;
create function public.affiliate_portal_report_sales(p_period date,p_currency text,p_plan text,p_initial integer,p_renewals integer,p_eligible_base_cents bigint,p_paid_commission_cents bigint)
returns boolean language plpgsql security definer set search_path='' as $$
declare identity uuid:=auth.uid(); aid uuid;
begin
 if identity is null or exists(select 1 from public.profiles where id=identity) or p_period is null or extract(day from p_period)<>1 or p_period>current_date or p_period<(date_trunc('month',current_date)-interval '23 months')::date then return false; end if;
 select x.id into aid from public.affiliate_portal_accounts x join auth.users u on u.id=x.auth_user_id
 where x.auth_user_id=identity and x.status='approved' and lower(trim(u.email))=x.email and u.email_confirmed_at is not null for update of x;
 if aid is null then return false; end if;
 insert into public.affiliate_portal_sales_metrics(account_id,period,currency,plan,initial_sales,renewals,eligible_base_cents,paid_commission_cents)
 values(aid,p_period,p_currency,p_plan,p_initial,p_renewals,p_eligible_base_cents,p_paid_commission_cents)
 on conflict(account_id,period,currency,plan) do update set initial_sales=excluded.initial_sales,renewals=excluded.renewals,eligible_base_cents=excluded.eligible_base_cents,paid_commission_cents=excluded.paid_commission_cents,review_state='reported',verified_at=null,verified_by=null,updated_at=clock_timestamp()
 where (public.affiliate_portal_sales_metrics.initial_sales,public.affiliate_portal_sales_metrics.renewals,public.affiliate_portal_sales_metrics.eligible_base_cents,public.affiliate_portal_sales_metrics.paid_commission_cents) is distinct from (excluded.initial_sales,excluded.renewals,excluded.eligible_base_cents,excluded.paid_commission_cents)
 or public.affiliate_portal_sales_metrics.review_state='returned';
 if found then insert into public.affiliate_portal_events(account_id,actor_id,action) values(aid,identity,'sales_metrics_reported'); end if;
 return true;
end;$$;
revoke all on function public.affiliate_portal_report_sales(date,text,text,integer,integer,bigint,bigint) from public,anon,authenticated;
grant execute on function public.affiliate_portal_report_sales(date,text,text,integer,integer,bigint,bigint) to authenticated;
create function public.affiliate_portal_my_performance()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare identity uuid:=auth.uid(); aid uuid; n jsonb; s jsonb;
begin
 if identity is null or exists(select 1 from public.profiles where id=identity) then return null; end if;
 select x.id into aid from public.affiliate_portal_accounts x join auth.users u on u.id=x.auth_user_id
 where x.auth_user_id=identity and x.status='approved' and lower(trim(u.email))=x.email and u.email_confirmed_at is not null;
 if aid is null then return null; end if;
 select coalesce(jsonb_agg(to_jsonb(v) order by v.period,v.network),'[]'::jsonb) into n from (select network,profile_url,period,followers,views,external_interactions,posts,qualified_entries,review_state from public.affiliate_portal_network_metrics where account_id=aid and period>=(date_trunc('month',current_date)-interval '23 months')::date) v;
 select coalesce(jsonb_agg(to_jsonb(v) order by v.period,v.currency,v.plan),'[]'::jsonb) into s from (select period,currency,plan,initial_sales,renewals,eligible_base_cents,paid_commission_cents,review_state from public.affiliate_portal_sales_metrics where account_id=aid and period>=(date_trunc('month',current_date)-interval '23 months')::date) v;
 return jsonb_build_object('networks',n,'sales',s);
end;$$;
revoke all on function public.affiliate_portal_my_performance() from public,anon,authenticated;
grant execute on function public.affiliate_portal_my_performance() to authenticated;

-- Internal verification is bound to the exact submitted version and the approved account.
-- Agreement about evidence is not an instruction to pay an affiliate.
create function public.affiliate_portal_review_metric(p_actor uuid,p_kind text,p_id uuid,p_expected_updated_at timestamptz,p_accept boolean)
returns boolean language plpgsql security definer set search_path='' as $$
declare aid uuid; changed uuid;
begin
 if not exists(select 1 from public.profiles where id=p_actor and role='admin') then raise exception 'denied' using errcode='42501'; end if;
 if p_kind='network' then select account_id into aid from public.affiliate_portal_network_metrics where id=p_id;
 elsif p_kind='sales' then select account_id into aid from public.affiliate_portal_sales_metrics where id=p_id;
 else return false; end if;
 if aid is null then return false; end if;
 perform 1 from public.affiliate_portal_accounts where id=aid and status='approved' for update;
 if not found then return false; end if;
 if p_kind='network' then
 update public.affiliate_portal_network_metrics set review_state=case when p_accept then 'verified' else 'returned' end,verified_at=case when p_accept then clock_timestamp() else null end,verified_by=case when p_accept then p_actor else null end,updated_at=clock_timestamp()
 where id=p_id and updated_at=p_expected_updated_at and review_state='reported' returning id into changed;
 else
 update public.affiliate_portal_sales_metrics set review_state=case when p_accept then 'verified' else 'returned' end,verified_at=case when p_accept then clock_timestamp() else null end,verified_by=case when p_accept then p_actor else null end,updated_at=clock_timestamp()
 where id=p_id and updated_at=p_expected_updated_at and review_state='reported' returning id into changed;
 end if;
 if changed is null then return false; end if;
 insert into public.affiliate_portal_events(account_id,actor_id,action) values(aid,p_actor,p_kind||'_metrics_'||case when p_accept then 'verified' else 'returned' end);
 return true;
end;$$;
revoke all on function public.affiliate_portal_review_metric(uuid,text,uuid,timestamptz,boolean) from public,anon,authenticated;
grant execute on function public.affiliate_portal_review_metric(uuid,text,uuid,timestamptz,boolean) to service_role;
