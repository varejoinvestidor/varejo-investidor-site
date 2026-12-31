// Generate an offline, review-only incremental upgrade. Never connects to a database.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const hash=s=>createHash('sha256').update(s).digest('hex');
const paths=['supabase/review/20261228_video_production_guard.sql','supabase/review/20261230_operational_center.sql'];
function unwrap(source,path){
 const wrappers=[...source.matchAll(/^(?:begin|commit|rollback);[ \t]*$/gim)];
 if(wrappers.length!==2||!/^begin;/i.test(wrappers[0][0])||!/^commit;/i.test(wrappers[1][0])||
 !/^\s*(?:--[^\n]*\n\s*)*$/.test(source.slice(0,wrappers[0].index))||
 !/^\s*$/.test(source.slice(wrappers[1].index+wrappers[1][0].length)))throw Error('Unexpected wrapper: '+path);
 return source.slice(0,wrappers[0].index)+source.slice(wrappers[0].index+wrappers[0][0].length,wrappers[1].index);
}
export function buildOperationsUpgrade(){
 const files=paths.map(path=>{const source=readFileSync(resolve(root,path),'utf8');return{path,sha256:hash(source),sql:unwrap(source,path)}});
 const before=`
-- REVIEW ONLY: existing app upgrade. No new project, credentials or seed data.
begin;
set local lock_timeout='10s';
set local statement_timeout='120s';
do $$begin
 if to_regnamespace('vi_ops') is not null or to_regnamespace('vi_ops_stage') is not null then raise exception 'upgrade_refuses_existing_center';end if;
 if coalesce((select md5(prosrc) from pg_proc where oid=to_regprocedure('public.vi_editorial_allowed(text,text,text,text)')),'')<>'7e37c90211ba8c4604518b50b3102f4a'
 or coalesce((select md5(prosrc) from pg_proc where oid=to_regprocedure('public.vi_video_record_production(text,text,text,text,text,text,uuid)')),'')<>'382c705879cf1b5051ab4c445e7ab695' then raise exception 'upgrade_dependency_revision_mismatch';end if;
end$$;
lock table public.vi_distribution_gate,public.vi_editorial_gate,public.vi_distribution_observations,public.vi_video_inventory,public.vi_video_destinations,public.vi_editorial_agents,public.vi_editorial_scopes in share row exclusive mode;
do $$begin
 if (select import_enabled from public.vi_distribution_gate where singleton) is distinct from false
 or (select enabled from public.vi_editorial_gate where singleton) is distinct from false then raise exception 'upgrade_requires_closed_gates';end if;
 if exists(select 1 from public.vi_distribution_observations) or exists(select 1 from public.vi_video_inventory)
 or exists(select 1 from public.vi_video_destinations) or exists(select 1 from public.vi_editorial_agents)
 or exists(select 1 from public.vi_editorial_scopes) then raise exception 'upgrade_baseline_changed_re_review';end if;
 if exists(select 1 from pg_trigger where tgrelid='auth.users'::regclass and tgname='on_auth_user_created' and not tgisinternal) then raise exception 'upgrade_legacy_profile_trigger';end if;
 if (select pg_get_userbyid(relowner) from pg_class where oid='storage.objects'::regclass) is distinct from 'supabase_storage_admin'
 or not exists(select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='Public read publisher media' and permissive='PERMISSIVE' and cmd='SELECT' and roles @> array['anon','authenticated']::name[] and cardinality(roles)=2 and qual='(bucket_id = ''publisher-media''::text)')
 or not exists(select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='Partners materials inaccessible to browser roles' and permissive='RESTRICTIVE')
 or (select public from storage.buckets where id='publisher-media') is distinct from true
 or (select public from storage.buckets where id='partners-private') is distinct from false then raise exception 'upgrade_storage_baseline_mismatch';end if;
end$$;
-- Add a restrictive SELECT fence. Do not ALTER an object owned by managed Storage,
-- remove any existing policy, change bucket visibility, or alter existing objects.
create policy "VI publisher media staff listing fence" on storage.objects as restrictive
 for select to anon,authenticated
 using (bucket_id <> 'publisher-media' or (select public.is_publisher_staff()));
`;
 const after=`
do $$begin
 if (select writes_enabled from vi_ops.gate) is distinct from false
 or (select enabled from public.vi_editorial_gate where singleton) is distinct from false
 or (select import_enabled from public.vi_distribution_gate where singleton) is distinct from false
 or exists(select 1 from vi_ops.work) or exists(select 1 from vi_ops.grants)
 or not exists(select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='VI publisher media staff listing fence' and permissive='RESTRICTIVE')
 or (select public from storage.buckets where id='publisher-media') is distinct from true
 or (select public from storage.buckets where id='partners-private') is distinct from false
 or exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='vi_ops' and c.relkind in ('r','p') and not c.relrowsecurity)
 then raise exception 'upgrade_postcheck_failed';end if;
end$$;
notify pgrst,'reload schema';
commit;
`;
 const sql=before+files.map(f=>'\n-- Source: '+f.path+' SHA256 '+f.sha256+'\n'+f.sql).join('\n')+after;
 return {sql,manifest:{purpose:'review-only incremental upgrade; explicit production approval required',sqlSha256:hash(sql),files:files.map(({path,sha256})=>({path,sha256}))}};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const out=process.argv[2];if(!out)throw Error('Usage: node scripts/prepare-operations-upgrade.mjs <new-output.sql>');
 const {sql,manifest}=buildOperationsUpgrade();
 writeFileSync(out,sql,{flag:'wx',mode:0o600});
 writeFileSync(out+'.manifest.json',JSON.stringify(manifest,null,2)+'\n',{flag:'wx',mode:0o600});
 console.log('Generated offline upgrade; no connection or SQL execution.');
}
