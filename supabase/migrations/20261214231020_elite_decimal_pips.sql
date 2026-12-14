-- The Admin can calculate fractional pips. Keep those values exact in both
-- the source operation and the monthly aggregate; retain existing rows and RLS.
begin;
set local lock_timeout = '5s';
set local statement_timeout = '90s';

alter table public.elite_operations
  alter column result_pips type numeric using result_pips::numeric;

alter table public.elite_monthly_reports
  alter column pips type numeric using pips::numeric;

commit;
