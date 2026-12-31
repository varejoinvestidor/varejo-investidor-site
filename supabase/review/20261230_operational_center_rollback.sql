-- Operational rollback only. Preserve all history and legacy records.
-- Run only under an approved production rollback procedure; do not drop vi_ops data.
begin;
update vi_ops.gate set writes_enabled=false where singleton;
revoke execute on function public.vi_ops_command(text,text,bigint,jsonb,uuid),public.vi_ops_import_work(jsonb,boolean,text,uuid) from authenticated;
commit;
