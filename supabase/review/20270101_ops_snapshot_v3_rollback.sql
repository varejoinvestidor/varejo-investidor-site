-- Rollback of the read-only revision; v2 and all prior data remain intact.
begin;
drop function if exists public.vi_ops_snapshot_v3(text,text,text,text,int,timestamptz,timestamptz,uuid,text,text,text,text,text,text);
commit;
