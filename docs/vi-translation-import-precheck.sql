-- Read-only. Run with the separately authorized admin connection before considering migration.
begin read only;
select 'duplicate_article_group_locale' issue,count(*) occurrences from (
  select translation_group_id,language from public.articles group by 1,2 having count(*)>1
) duplicates
union all
select 'mismatched_link',count(*) from public.article_translations t
left join public.articles a on a.id=t.article_id
where a.id is null or (a.translation_group_id,a.language) is distinct from (t.translation_group_id,t.language)
union all
select 'missing_link_for_non_pt_group_variant',count(*) from public.articles a
where a.language<>'pt' and exists(select 1 from public.articles p where p.translation_group_id=a.translation_group_id and p.id<>a.id)
and not exists(select 1 from public.article_translations t where t.article_id=a.id);
rollback;
