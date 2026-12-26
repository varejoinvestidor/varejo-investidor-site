-- Only verified direction can change the illustrative commercial split.
-- Use compare-and-set and a single database transaction with history and audit.
-- This does not change payment platform rules, historical commissions, or contracts.
create or replace function public.partners_review_commercial_split(
 p_actor uuid, p_expected timestamptz,p_affiliate numeric,p_leader numeric,p_house numeric,p_note text
) returns boolean language plpgsql security definer set search_path='' as $$
declare old_row public.partners_settings%rowtype; changed_at timestamptz;
begin
 if not exists(select 1 from public.profiles where id=p_actor and role='admin') then
  raise exception 'denied' using errcode='42501';
 end if;
 if p_expected is null or p_affiliate is null or p_leader is null or p_house is null
 or not (p_affiliate between 0 and 100 and p_leader between 0 and 100 and p_house between 0 and 100)
 or p_affiliate+p_leader+p_house<>100
 or round(p_affiliate,2)<>p_affiliate or round(p_leader,2)<>p_leader or round(p_house,2)<>p_house
 or length(trim(coalesce(p_note,''))) not between 1 and 500 then return false; end if;
 select * into old_row from public.partners_settings where id=1 for update;
 if not found or old_row.updated_at is distinct from p_expected then return false; end if;
 if (old_row.affiliate_percent,old_row.leader_percent,old_row.house_percent)=(p_affiliate,p_leader,p_house) then return false; end if;
 changed_at:=clock_timestamp();
 update public.partners_settings set affiliate_percent=p_affiliate,leader_percent=p_leader,house_percent=p_house,updated_at=changed_at where id=1;
 insert into public.partners_commission_rules(affiliate_percent,leader_percent,house_percent,note,created_at)
 values(p_affiliate,p_leader,p_house,trim(p_note),changed_at);
 insert into public.partners_audit_logs(entity,action,snapshot)
 values('commercial','update',jsonb_build_object('actor_id',p_actor,'old',jsonb_build_object('affiliate',old_row.affiliate_percent,'leader',old_row.leader_percent,'house',old_row.house_percent),'new',jsonb_build_object('affiliate',p_affiliate,'leader',p_leader,'house',p_house),'note',trim(p_note),'at',changed_at));
 return true;
end;$$;
revoke all on function public.partners_review_commercial_split(uuid,timestamptz,numeric,numeric,numeric,text) from public,anon,authenticated;
grant execute on function public.partners_review_commercial_split(uuid,timestamptz,numeric,numeric,numeric,text) to service_role;
