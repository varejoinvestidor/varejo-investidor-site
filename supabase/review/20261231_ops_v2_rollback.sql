-- Operational rollback: disable all mutation routes, retain audit and existing rows.
-- Execute only on verified target after authorized rollback. No DROP or DELETE.
begin;
update vi_ops.gate set writes_enabled=false where singleton;
update public.vi_distribution_gate set import_enabled=false where singleton;
revoke execute on function public.vi_ops_command(text,text,bigint,jsonb,uuid),public.vi_ops_import_work(jsonb,boolean,text,uuid),public.vi_ops_reconcile_work(jsonb,boolean,text,uuid) from authenticated;
commit;
