-- Bind a review to the submission actually examined. Old service-only RPC remains
-- installed for rollback to current production; the revised admin uses this one.
create or replace function public.affiliate_portal_review_step_version(
 p_actor uuid,p_id uuid,p_step text,p_expected_submitted_at timestamptz,p_accept boolean
) returns boolean language plpgsql security definer set search_path='' as $$
declare deps text[]; changed text;
begin
 if not exists(select 1 from public.profiles where id=p_actor and role='admin') then raise exception 'denied' using errcode='42501'; end if;
 if p_expected_submitted_at is null then return false; end if;
 perform 1 from public.affiliate_portal_accounts where id=p_id and status='approved' for update;
 if not found then return false; end if;
 deps:=public.affiliate_portal_step_dependencies(p_step);
 if deps is null then return false; end if;
 if p_accept and exists(select 1 from unnest(deps) d(step) where not exists(select 1 from public.affiliate_portal_progress p where p.account_id=p_id and p.step_id=d.step and p.verified_at is not null)) then return false; end if;
 update public.affiliate_portal_progress set verified_at=case when p_accept then clock_timestamp() else null end,verified_by=case when p_accept then p_actor else null end,submitted_at=case when p_accept then submitted_at else null end,updated_at=clock_timestamp()
 where account_id=p_id and step_id=p_step and submitted_at=p_expected_submitted_at and verified_at is null
 returning step_id into changed;
 if changed is null then return false; end if;
 insert into public.affiliate_portal_events(account_id,actor_id,action,step_id)
 values(p_id,p_actor,case when p_accept then 'step_verified' else 'step_returned' end,p_step);
 return true;
end;$$;
revoke all on function public.affiliate_portal_review_step_version(uuid,uuid,text,timestamptz,boolean) from public,anon,authenticated;
grant execute on function public.affiliate_portal_review_step_version(uuid,uuid,text,timestamptz,boolean) to service_role;
