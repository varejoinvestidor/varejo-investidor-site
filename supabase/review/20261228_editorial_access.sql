-- REVIEW ONLY. Apply after #161, official project preflight, explicit approval and isolated QA.
-- Separate Auth identities deliberately have NO Publisher profile. This is not a new publisher or queue.
begin;
create table public.vi_editorial_gate (singleton boolean primary key default true check(singleton), enabled boolean not null default false);
insert into public.vi_editorial_gate values(true,false);
create table public.vi_editorial_agents (
  user_id uuid primary key references auth.users(id) on delete restrict,
  approved_email text not null check(approved_email=lower(trim(approved_email))),
  label text not null check(length(label) between 1 and 80),
  enabled boolean not null default false,
  approved_by uuid not null references auth.users(id) on delete restrict,
  approved_at timestamptz not null default now()
);
create table public.vi_editorial_scopes (
  user_id uuid not null references public.vi_editorial_agents(user_id) on delete restrict,
  network text not null check(network in ('site','facebook','instagram','threads','youtube','x','binance','tiktok','linkedin','okx')),
  account_key text not null check(account_key ~ '^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$'),
  locale text not null check(locale in ('pt','en','es','fr','hi','ar','fa','tr','ja','de','it','ru','id','pl','tl','ko','vi','th','bn','zh','ur','he','uk','ms')),
  operation text not null check((network='site' and account_key='publisher' and operation='article_draft') or (network<>'site' and operation='receipt')),
  primary key(user_id,network,account_key,locale,operation)
);
create table public.vi_editorial_audit (
  id bigint generated always as identity primary key,
  actor_id uuid not null references auth.users(id) on delete restrict,
  action text not null,
  target_key text not null,
  operation_key uuid not null,
  recorded_at timestamptz not null default now(),
  evidence jsonb not null default '{}'::jsonb,
  unique(actor_id,operation_key)
);
create table public.vi_editorial_articles (
  article_id uuid primary key references public.articles(id) on delete cascade,
  user_id uuid not null references public.vi_editorial_agents(user_id) on delete restrict
);
alter table public.vi_editorial_gate enable row level security;
alter table public.vi_editorial_agents enable row level security;
alter table public.vi_editorial_scopes enable row level security;
alter table public.vi_editorial_audit enable row level security;
alter table public.vi_editorial_articles enable row level security;
revoke all on public.vi_editorial_gate,public.vi_editorial_agents,public.vi_editorial_scopes,public.vi_editorial_audit,public.vi_editorial_articles from public,anon,authenticated,service_role;

-- Defense in depth: agent identity cannot acquire a Publisher profile while its grant record exists,
-- including disabled grants. Direction must explicitly decommission it outside this workflow first.
create function public.vi_editorial_no_staff() returns trigger language plpgsql security definer set search_path='' as $$
begin
 perform pg_advisory_xact_lock(hashtextextended(new.id::text,15));
 if exists(select 1 from public.vi_editorial_agents where user_id=new.id) then
   raise exception 'editorial_identity_cannot_be_staff' using errcode='42501';
 end if;
 return new;
end $$;
revoke all on function public.vi_editorial_no_staff() from public,anon,authenticated,service_role;
create trigger vi_editorial_no_staff before insert or update of id on public.profiles for each row execute function public.vi_editorial_no_staff();

-- Affiliate identities are a distinct trust domain. Reject an editorial UUID or approved email
-- at the existing affiliate account table, including claim flows from authenticated users.
create function public.vi_editorial_no_affiliate() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.auth_user_id is not null then perform pg_advisory_xact_lock(hashtextextended(new.auth_user_id::text,15));end if;
 perform pg_advisory_xact_lock(hashtextextended(new.email,19));
 if exists(select 1 from public.vi_editorial_agents a where a.user_id=new.auth_user_id or a.approved_email=new.email)
 then raise exception 'editorial_identity_cannot_be_affiliate' using errcode='42501';end if;
 return new;
end $$;
revoke all on function public.vi_editorial_no_affiliate() from public,anon,authenticated,service_role;
create trigger vi_editorial_no_affiliate before insert or update of auth_user_id,email on public.affiliate_portal_accounts for each row execute function public.vi_editorial_no_affiliate();

create function public.vi_editorial_allowed(p_operation text,p_network text,p_account text,p_locale text)
returns boolean language sql stable security definer set search_path='' as $$
 select coalesce((select enabled from public.vi_editorial_gate where singleton),false)
 and exists(select 1 from public.vi_editorial_agents a join auth.users u on u.id=a.user_id
  join public.vi_editorial_scopes s on s.user_id=a.user_id
  where a.user_id=auth.uid() and a.enabled and u.email_confirmed_at is not null and lower(trim(u.email))=a.approved_email
  and not exists(select 1 from public.profiles p where p.id=a.user_id)
  and not exists(select 1 from public.affiliate_portal_accounts f where f.auth_user_id=a.user_id or f.email=a.approved_email)
  and s.operation=p_operation and s.network=p_network and s.account_key=p_account and s.locale=p_locale)
$$;
revoke all on function public.vi_editorial_allowed(text,text,text,text) from public,anon,authenticated,service_role;

-- Direction only. Provision existing, separately verified Auth UUID; reject staff. Scope is exact,
-- never wildcard. Idempotent exact replay; configuration edits get a new operation key.
create function public.vi_editorial_configure(p_user uuid,p_label text,p_enabled boolean,p_scopes jsonb,p_operation_key uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s jsonb; request jsonb; previous public.vi_editorial_audit%rowtype; verified_email text;
begin
 if not coalesce(public.is_publisher_admin(),false) then raise exception 'insufficient_privilege' using errcode='42501';end if;
 if p_user is null or p_user=auth.uid() or p_operation_key is null or p_label is null or length(btrim(p_label)) not between 1 and 80 or
  p_enabled is null or p_scopes is null or jsonb_typeof(p_scopes)<>'array' or jsonb_array_length(p_scopes)>100 or (p_enabled and jsonb_array_length(p_scopes)=0)
  then raise exception 'invalid_grant' using errcode='22023';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,15));
 -- Serialize with profile creation; even if an uncoordinated profile write races, all agent RPCs deny staff.
 select lower(trim(email)) into verified_email from auth.users where id=p_user;
 perform pg_advisory_xact_lock(hashtextextended(verified_email,19));
 if verified_email is null or exists(select 1 from public.profiles where id=p_user)
 or exists(select 1 from public.affiliate_portal_accounts f where f.auth_user_id=p_user or f.email=verified_email)
 then raise exception 'identity_not_dedicated' using errcode='42501';end if;
 request:=jsonb_build_object('user_id',p_user,'label',btrim(p_label),'enabled',p_enabled,'scopes',p_scopes);
 select * into previous from public.vi_editorial_audit where actor_id=auth.uid() and operation_key=p_operation_key;
 if found then
  if previous.action<>'configure' or previous.evidence<>request then raise exception 'replay_conflict' using errcode='23505';end if;
  return jsonb_build_object('ok',true,'repeated',true);
 end if;
 insert into public.vi_editorial_agents(user_id,approved_email,label,enabled,approved_by) values(p_user,verified_email,btrim(p_label),p_enabled,auth.uid())
 on conflict(user_id) do update set approved_email=excluded.approved_email,label=excluded.label,enabled=excluded.enabled,approved_by=excluded.approved_by,approved_at=now();
 delete from public.vi_editorial_scopes where user_id=p_user;
 for s in select value from jsonb_array_elements(p_scopes) loop
   if jsonb_typeof(s)<>'object' or not(s ?& array['network','account_key','locale','operation']) or
   exists(select 1 from jsonb_object_keys(s) k where k not in ('network','account_key','locale','operation'))
   then raise exception 'invalid_scope' using errcode='22023';end if;
   insert into public.vi_editorial_scopes values(p_user,s->>'network',s->>'account_key',s->>'locale',s->>'operation');
 end loop;
 insert into public.vi_editorial_audit(actor_id,action,target_key,operation_key,evidence) values(auth.uid(),'configure',p_user::text,p_operation_key,request);
 return jsonb_build_object('ok',true,'repeated',false);
end $$;
revoke all on function public.vi_editorial_configure(uuid,text,boolean,jsonb,uuid) from public,anon,authenticated,service_role;
grant execute on function public.vi_editorial_configure(uuid,text,boolean,jsonb,uuid) to authenticated;

create function public.vi_editorial_directory() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not coalesce(public.is_publisher_admin(),false) then raise exception 'insufficient_privilege' using errcode='42501';end if;
 return jsonb_build_object('enabled',(select enabled from public.vi_editorial_gate where singleton),
 'agents',coalesce((select jsonb_agg(jsonb_build_object('user_id',a.user_id,'label',a.label,'enabled',a.enabled,
   'scopes',coalesce((select jsonb_agg(jsonb_build_object('network',s.network,'account_key',s.account_key,'locale',s.locale,'operation',s.operation)
     order by s.network,s.account_key,s.locale) from public.vi_editorial_scopes s where s.user_id=a.user_id),'[]'::jsonb)))
   from public.vi_editorial_agents a),'[]'::jsonb),
 'audit',coalesce((select jsonb_agg(to_jsonb(q)) from (select a.action,a.actor_id,a.target_key,a.recorded_at
  from public.vi_editorial_audit a order by a.id desc limit 100) q),'[]'::jsonb));
end $$;
revoke all on function public.vi_editorial_directory() from public,anon,authenticated,service_role;
grant execute on function public.vi_editorial_directory() to authenticated;

-- Sanitized projection only: no user/credentials, no private level, no operational lease.
-- Bounded page of latest approved existing parts. This is the same #161 read-model.
create function public.vi_editorial_workspace(p_page integer default 1)
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if p_page is null or p_page not between 1 and 5000 then raise exception 'invalid_page' using errcode='22023';end if;
 if not exists(select 1 from public.vi_editorial_scopes s where s.user_id=auth.uid() and public.vi_editorial_allowed(s.operation,s.network,s.account_key,s.locale))
 then raise exception 'insufficient_privilege' using errcode='42501';end if;
 return jsonb_build_object(
 'label',(select label from public.vi_editorial_agents where user_id=auth.uid()),
 'article_locales',coalesce((select jsonb_agg(s.locale order by s.locale) from public.vi_editorial_scopes s where s.user_id=auth.uid() and s.operation='article_draft'),'[]'::jsonb),
 'articles',coalesce((select jsonb_agg(to_jsonb(q)) from (
   select a.id,a.title,a.slug,a.language,a.status,a.updated_at,a.subtitle,a.excerpt,a.content
   from public.vi_editorial_articles x join public.articles a on a.id=x.article_id
   where x.user_id=auth.uid() and public.vi_editorial_allowed('article_draft','site','publisher',a.language)
   order by a.updated_at desc,a.id limit 20 offset (p_page-1)*20) q),'[]'::jsonb),
 'parts',coalesce((select jsonb_agg(to_jsonb(q)) from (
   select d.identity_key,d.network,d.account_key,d.locale,d.edition_at,d.observed_at,d.conflict_codes,
   d.record->>'edition_key' as edition_key,d.record->>'topic_key' as topic_key,d.record->>'format' as format,
   d.record->>'part_type' as part_type,d.record->>'part_index' as part_index,d.record->>'part_count' as part_count,
   d.record->>'status' as status,d.record->>'receipt_id' as receipt_id,d.record->>'permalink' as permalink
   from public.vi_distribution_current d
   where d.record->>'visibility'='public' and d.record->>'level'<>'harpia' and d.record->>'approval'='yes'
     and public.vi_editorial_allowed('receipt',d.network,d.account_key,d.locale)
   order by d.edition_at desc,d.identity_key limit 50 offset (p_page-1)*50) q),'[]'::jsonb));
end $$;
revoke all on function public.vi_editorial_workspace(integer) from public,anon,authenticated,service_role;
grant execute on function public.vi_editorial_workspace(integer) to authenticated;

-- A receipt is a human/operator report, not independent destination confirmation.
-- Only an existing approved/public part, expected timestamp CAS, exact grant, receipt or platform permalink.
-- Operator cannot create a part, claim an execution lease, override terminal/uncertain state, or publish.
create function public.vi_editorial_record_receipt(p_identity text,p_expected timestamptz,p_receipt text,p_permalink text,p_observed timestamptz,p_operation_key uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare d public.vi_distribution_current%rowtype; previous public.vi_editorial_audit%rowtype; v jsonb; req jsonb; now_at timestamptz:=date_trunc('milliseconds',clock_timestamp()); ref text;
begin
 if p_identity is null or length(p_identity)>600 or p_expected is null or p_operation_key is null or p_observed is null or p_observed>now_at
  or (p_receipt is null and p_permalink is null) or (p_receipt is not null and p_receipt!~'^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$')
  then raise exception 'invalid_receipt' using errcode='22023';end if;
 req:=jsonb_build_object('target',p_identity,'expected',p_expected,'receipt',p_receipt,'permalink',p_permalink);
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,15));
 perform pg_advisory_xact_lock(hashtextextended(p_identity,16));
 select * into d from public.vi_distribution_current where identity_key=p_identity;
 if not found or d.record->>'visibility'<>'public' or d.record->>'level'='harpia' or d.record->>'approval'<>'yes'
 or not public.vi_editorial_allowed('receipt',d.network,d.account_key,d.locale)
 then raise exception 'insufficient_privilege' using errcode='42501';end if;
 select * into previous from public.vi_editorial_audit where actor_id=auth.uid() and operation_key=p_operation_key;
 if found then
  if previous.action<>'receipt' or previous.evidence<>req then raise exception 'replay_conflict' using errcode='23505';end if;
  return jsonb_build_object('ok',true,'repeated',true,'status','receipt_recorded');
 end if;
 if d.observed_at<>p_expected or cardinality(d.conflict_codes)>0 or d.record->>'status' not in ('ready','reserved','scheduled','accepted')
 or p_observed<d.edition_at or not public.vi_distribution_permalink_ok(d.network,p_permalink)
 then raise exception 'requires_reconciliation' using errcode='22023';end if;
 -- Serialize receipt checks by account; no existing identity may claim the same ID/link.
 perform pg_advisory_xact_lock(hashtextextended(d.network||':'||d.account_key,17));
 if exists(select 1 from public.vi_distribution_observations o where o.network=d.network and o.account_key=d.account_key and
   ((p_receipt is not null and o.receipt_id=p_receipt) or (p_permalink is not null and o.permalink=p_permalink)))
 then raise exception 'receipt_already_recorded' using errcode='23505';end if;
 if now_at<=d.observed_at then raise exception 'requires_reconciliation' using errcode='22023';end if;
 ref:=p_operation_key::text;
 v:=d.record||jsonb_build_object('status','receipt_recorded','reason','none','evidence','operator_report',
    'source','central','source_ref',ref,'receipt_id',p_receipt,'permalink',p_permalink,
    'verified_at',to_char(p_observed at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    'observed_at',to_char(now_at at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'));
 insert into public.vi_distribution_observations(source,source_ref,observed_at,edition_at,identity_key,network,account_key,locale,status,receipt_id,permalink,part_count,record)
 values('central',ref,now_at,d.edition_at,d.identity_key,d.network,d.account_key,d.locale,'receipt_recorded',p_receipt,p_permalink,(d.record->>'part_count')::integer,v);
 insert into public.vi_editorial_audit(actor_id,action,target_key,operation_key,evidence) values(auth.uid(),'receipt',p_identity,p_operation_key,req);
 return jsonb_build_object('ok',true,'repeated',false,'status','receipt_recorded');
end $$;
revoke all on function public.vi_editorial_record_receipt(text,timestamptz,text,text,timestamptz,uuid) from public,anon,authenticated,service_role;
grant execute on function public.vi_editorial_record_receipt(text,timestamptz,text,text,timestamptz,uuid) to authenticated;

-- Article preparation uses the existing Publisher table. No permission to publish, schedule,
-- alter a public article or another operator's draft. Plain text -> safe paragraph nodes only.
create function public.vi_editorial_save_article(p_id uuid,p_expected timestamptz,p_locale text,p_slug text,p_title text,p_subtitle text,p_excerpt text,p_body text,p_review boolean,p_operation_key uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare v_id uuid; stamp timestamptz; v_content jsonb; request jsonb; previous public.vi_editorial_audit%rowtype;
begin
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,15));
 if not public.vi_editorial_allowed('article_draft','site','publisher',p_locale) then raise exception 'insufficient_privilege' using errcode='42501';end if;
 if p_operation_key is null or p_title is null or length(btrim(p_title)) not between 1 and 200 or p_slug is null or p_slug!~'^[a-z0-9]+(-[a-z0-9]+)*$' or length(p_slug)>160
 or p_body is null or length(btrim(p_body)) not between 1 and 120000 or p_subtitle is null or length(p_subtitle)>800
 or p_excerpt is null or length(p_excerpt)>2000 or p_review is null or (p_id is null)<>(p_expected is null)
 then raise exception 'invalid_article' using errcode='22023';end if;
 request:=jsonb_build_object('id',p_id,'expected',p_expected,'locale',p_locale,'slug',p_slug,'title',p_title,'subtitle',p_subtitle,'excerpt',p_excerpt,'body',p_body,'review',p_review);
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text||p_operation_key::text,18));
 select * into previous from public.vi_editorial_audit where actor_id=auth.uid() and operation_key=p_operation_key;
 if found then
   if previous.action<>'article' or previous.evidence->>'request_hash'<>encode(sha256(convert_to(request::text,'UTF8')),'hex') then raise exception 'replay_conflict' using errcode='23505';end if;
   return jsonb_build_object('ok',true,'id',previous.target_key,'updated_at',previous.evidence->'updated_at','repeated',true);
 end if;
 select jsonb_build_object('type','doc','content',jsonb_agg(jsonb_build_object('type','paragraph','content',jsonb_build_array(jsonb_build_object('type','text','text',line))) order by ord))
 into v_content from regexp_split_to_table(p_body,E'\n+') with ordinality t(line,ord) where btrim(line)<>'';
 if p_id is null then
   insert into public.articles(title,slug,language,subtitle,excerpt,content,status)
   values(btrim(p_title),p_slug,p_locale,p_subtitle,p_excerpt,v_content,(case when p_review then 'review' else 'draft' end)::public.article_status)
   returning articles.id,updated_at into v_id,stamp;
   insert into public.vi_editorial_articles values(v_id,auth.uid());
 else
   update public.articles a set title=btrim(p_title),slug=p_slug,subtitle=p_subtitle,excerpt=p_excerpt,content=v_content,
      status=(case when p_review then 'review' else 'draft' end)::public.article_status
   where a.id=p_id and a.language=p_locale and a.status='draft' and a.updated_at=p_expected
     and exists(select 1 from public.vi_editorial_articles x where x.article_id=a.id and x.user_id=auth.uid())
   returning a.id,a.updated_at into v_id,stamp;
   if not found then raise exception 'requires_reconciliation' using errcode='22023';end if;
 end if;
 insert into public.vi_editorial_audit(actor_id,action,target_key,operation_key,evidence)
 values(auth.uid(),'article',v_id::text,p_operation_key,jsonb_build_object('request_hash',encode(sha256(convert_to(request::text,'UTF8')),'hex'),'updated_at',stamp));
 return jsonb_build_object('ok',true,'id',v_id,'updated_at',stamp,'repeated',false);
end $$;
revoke all on function public.vi_editorial_save_article(uuid,timestamptz,text,text,text,text,text,text,boolean,uuid) from public,anon,authenticated,service_role;
grant execute on function public.vi_editorial_save_article(uuid,timestamptz,text,text,text,text,text,text,boolean,uuid) to authenticated;
commit;
