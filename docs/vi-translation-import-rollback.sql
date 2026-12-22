-- Operational order: disable Admin feature flag, restore old application code, then rollback schema if authorized.
-- Keeps all articles, group links and history. Rollback does not remove imported drafts.
begin;
set local lock_timeout='3s';
drop function if exists public.vi_create_translation_draft(uuid,text,jsonb,timestamptz);
alter table public.articles drop constraint if exists vi_articles_group_language_unique;
commit;
