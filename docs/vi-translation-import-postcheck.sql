-- Read only. Confirm all results before activation; no synthetic records on production.
begin read only;
select n.nspname as schema_name,p.proname,pg_get_userbyid(p.proowner) as owner,
       not p.prosecdef as security_invoker,
       has_function_privilege('authenticated',p.oid,'EXECUTE') as authenticated_execute,
       has_function_privilege('anon',p.oid,'EXECUTE') as anonymous_execute,
       p.proconfig as fixed_settings
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where p.oid=to_regprocedure('public.vi_create_translation_draft(uuid,text,jsonb,timestamptz)');
select c.relname,c.relrowsecurity as rls,p.conname,p.convalidated,p.contype,pg_get_constraintdef(p.oid)
from pg_class c left join pg_constraint p on p.conrelid=c.oid
  and p.conname in ('vi_articles_group_language_unique','article_translations_translation_group_id_language_key')
where c.oid in ('public.articles'::regclass,'public.article_translations'::regclass);
select 'duplicates_or_bad_links' as issue,
  (select count(*) from (select 1 from public.articles group by translation_group_id,language having count(*)>1) d)
  +(select count(*) from public.article_translations t left join public.articles a on a.id=t.article_id
       where a.id is null or (t.translation_group_id,t.language) is distinct from (a.translation_group_id,a.language)) as occurrences;
rollback;
