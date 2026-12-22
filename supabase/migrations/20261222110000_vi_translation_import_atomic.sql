-- Review-only proposal: run the read-only precheck first, and apply only in a separately authorized release.
begin;
set local lock_timeout = '3s';
-- Prevent a legacy writer from slipping in between the precheck and installing the guard.
lock table public.articles, public.article_translations in share row exclusive mode;

do $$
begin
  if exists(select 1 from public.articles group by translation_group_id,language having count(*)>1)
     or exists(select 1 from public.article_translations t left join public.articles a on a.id=t.article_id
          where a.id is null or (t.translation_group_id,t.language) is distinct from (a.translation_group_id,a.language))
     or exists(select 1 from public.articles a where a.language<>'pt'
          and exists(select 1 from public.articles peer where peer.translation_group_id=a.translation_group_id and peer.id<>a.id)
          and not exists(select 1 from public.article_translations t where t.article_id=a.id)) then
    raise exception 'VI translation integrity precheck failed; reconcile separately before migration';
  end if;
end $$;

alter table public.articles add constraint vi_articles_group_language_unique unique(translation_group_id,language);

-- SECURITY INVOKER: this uses the same authenticated client and Publisher RLS. No service role or privilege elevation.
create function public.vi_create_translation_draft(
  p_source_id uuid, p_language text, p_draft jsonb default null, p_expected_source_at timestamptz default null
)
returns table(receipt text, article_id uuid, article_slug text)
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  origin public.articles%rowtype;
  made public.articles%rowtype;
  v_role text := public.current_user_role()::text;
  v_slug text;
  v_body jsonb;
  failure_constraint text;
begin
  if auth.uid() is null or v_role is null or v_role not in ('admin','editor','author') then
    raise exception using errcode='42501', message='publisher permission required';
  end if;
  if p_language is null or p_language not in ('pt','en','es','fr','de','it','ar','fa','hi','ur','bn','tr','ru','id','vi','th','tl','zh','ja','ko','pl','he','uk','ms') then
    raise exception using errcode='22023', message='invalid locale';
  end if;
  if p_draft is not null and v_role not in ('admin','editor') then
    raise exception using errcode='42501',message='editor permission required';
  end if;
  if p_draft is null then
    select * into origin from public.articles a where a.id=p_source_id;
  else
    select * into origin from public.articles a where a.id=p_source_id for share;
  end if;
  if not found then return query select 'source_changed',null::uuid,null::text; return; end if;
  if p_language=origin.language then raise exception using errcode='22023',message='same language'; end if;
  if p_draft is not null then
    if origin.language<>'pt' or origin.status<>'published' or origin.cover_image is null or
      origin.published_at is null or origin.published_at>now() or p_expected_source_at is null or
      origin.updated_at<>p_expected_source_at then
      return query select 'source_changed',null::uuid,null::text; return;
    end if;
    if jsonb_typeof(p_draft) is distinct from 'object' or pg_column_size(p_draft)>450000
       or coalesce(length(btrim(p_draft->>'title')),0) not between 1 and 190
       or coalesce(length(btrim(p_draft->>'subtitle')),0) not between 1 and 330
       or coalesce(length(btrim(p_draft->>'excerpt')),0) not between 1 and 620
       or (p_draft->>'slug') is null or length(p_draft->>'slug')>140
       or (p_draft->>'slug') !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
       or (p_draft#>>'{content,type}') is distinct from 'doc'
       or jsonb_typeof(p_draft#>'{content,content}') is distinct from 'array' then
      raise exception using errcode='22023',message='invalid draft payload';
    end if;
    v_slug := p_draft->>'slug'; v_body:=p_draft->'content';
  else
    v_slug:=origin.slug||'-'||p_language; v_body:=origin.content;
  end if;
  begin
    insert into public.articles(translation_group_id,title,slug,subtitle,excerpt,content,cover_image,author_id,
      category_id,language,status,sources,references_text)
    values(origin.translation_group_id,coalesce(p_draft->>'title',origin.title),v_slug,
      coalesce(p_draft->>'subtitle',origin.subtitle),coalesce(p_draft->>'excerpt',origin.excerpt),
      v_body,origin.cover_image,auth.uid(),origin.category_id,p_language,'draft',origin.sources,origin.references_text)
    returning * into made;
    insert into public.article_translations(translation_group_id,article_id,language)
    values(origin.translation_group_id,made.id,p_language);
    return query select 'created', made.id, made.slug;
  exception when unique_violation then
    get stacked diagnostics failure_constraint = constraint_name;
    if failure_constraint not in ('vi_articles_group_language_unique','articles_slug_language_unique','article_translations_translation_group_id_language_key') then raise; end if;
    -- Exception subtransaction rolls both inserts back, including linkage collision.
    return query select 'conflict',null::uuid,null::text;
  end;
end $$;
revoke all on function public.vi_create_translation_draft(uuid,text,jsonb,timestamptz) from public,anon;
grant execute on function public.vi_create_translation_draft(uuid,text,jsonb,timestamptz) to authenticated;
commit;
