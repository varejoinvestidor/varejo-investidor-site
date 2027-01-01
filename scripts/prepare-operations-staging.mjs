// Generates a guarded, transactionally installed SQL bundle. Never connects to
// Supabase or executes SQL. Intended ONLY for a brand new disposable QA project.
import {readFileSync, writeFileSync} from "node:fs";
import {createHash, randomUUID} from "node:crypto";
import {fileURLToPath} from "node:url";
import {resolve, dirname} from "node:path";
const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
export const sourceFiles=Object.freeze([
 "supabase/migrations/20260308120000_publisher_foundation.sql",
 "supabase/migrations/20260308120001_storage_publisher_media.sql",
 "supabase/migrations/20261207180000_publisher_profile_provisioning.sql",
 "supabase/migrations/20261222090000_publisher_storage_select_and_trigger_path.sql",
 "supabase/migrations/20261226130000_affiliate_portal.sql",
 "supabase/migrations/20261226130100_affiliate_private_materials.sql",
 "supabase/review/20261228_distribution_observations.sql",
 "supabase/review/20261228_editorial_access.sql",
 "supabase/review/20261228_video_inventory.sql",
 "supabase/review/20261228_video_production_guard.sql",
 "supabase/review/20261230_operational_center.sql"
]);
const hash=s=>createHash("sha256").update(s).digest("hex");
const markerPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const refPattern=/^[a-z0-9]{20}$/;
function unwrap(source,path){
 // Only allow the reviewed top-level begin/commit wrapper, never infer or
 // remove transaction bodies in function definitions.
 const wrappers=[...source.matchAll(/^(?:begin|commit|rollback);[ \t]*$/gim)];
 if(!wrappers.length)return source;
 if(wrappers.length!==2||!/^begin;/i.test(wrappers[0][0])||!/^commit;/i.test(wrappers[1][0])||
    !/^\s*(?:--[^\n]*\n\s*)*$/.test(source.slice(0,wrappers[0].index))||
    !/^\s*$/.test(source.slice(wrappers[1].index+wrappers[1][0].length)))
   throw new Error("Unsupported transaction wrapper: "+path);
 return source.slice(0,wrappers[0].index)+source.slice(wrappers[0].index+wrappers[0][0].length,wrappers[1].index);
}
export function buildStagingBootstrap({projectRef,marker=randomUUID()}){
 // projectRef is recorded for receipt verification, not proof of remote DB
 // identity. A separate operator must verify the selected project via its API.
 if(!refPattern.test(projectRef??""))throw new Error("An explicitly approved staging project ref is required");
 if(!markerPattern.test(marker))throw new Error("Invalid staging receipt marker");
 const files=sourceFiles.map(path=>{const source=readFileSync(resolve(root,path),"utf8");return {path,sha256:hash(source),sql:unwrap(source,path)}});
 // The empty QA bundle is not replaying a live migration history. Supabase
 // postgres can CREATE a policy on storage.objects, but ALTER POLICY requires
 // the managed table owner. Fold the exact reviewed legacy and hardening SQL
 // into its final least-privilege policy; never grant ownership or elevate.
 const legacyPolicy="create policy \"Public read publisher media\"\non storage.objects for select\nto anon, authenticated\nusing (bucket_id = 'publisher-media');";
 const hardeningPolicy="do $$\nbegin\n  if exists (\n    select 1 from pg_catalog.pg_policy\n    where polrelid = 'storage.objects'::pg_catalog.regclass\n      and polname = 'Public read publisher media'\n  ) then\n    alter policy \"Public read publisher media\" on storage.objects\n      rename to \"Staff read publisher media\";\n  end if;\nend;\n$$;\nalter policy \"Staff read publisher media\" on storage.objects\n  to authenticated\n  using (bucket_id = 'publisher-media' and (select public.is_publisher_staff()));";
 const finalPolicy="create policy \"Staff read publisher media\"\non storage.objects for select\nto authenticated\nusing (bucket_id = 'publisher-media' and (select public.is_publisher_staff()));";
 const legacyFile=files.find(f=>f.path===sourceFiles[1]);
 const hardeningFile=files.find(f=>f.path===sourceFiles[3]);
 if(legacyFile.sql.split(legacyPolicy).length!==2||hardeningFile.sql.split(hardeningPolicy).length!==2)throw new Error("Reviewed QA storage policy changed; re-review the fold");
 legacyFile.sql=legacyFile.sql.replace(legacyPolicy,()=>finalPolicy);
 hardeningFile.sql=hardeningFile.sql.replace(hardeningPolicy,()=>"-- QA-only: final staff SELECT policy installed directly by folded predecessor.");
 const digest=hash(JSON.stringify(files.map(({path,sha256})=>({path,sha256}))));
 const guard=`-- QA ONLY. Confirm project ref ${projectRef} out of band before any SQL execution.
-- Source digest: ${digest}
-- Empty managed Auth/Storage schemas must already exist. No production use.
begin;
do $$begin
 if current_setting('transaction_read_only')='on' then raise exception 'qa_bootstrap_readonly';end if;
 if to_regclass('auth.users') is null or to_regclass('storage.buckets') is null or to_regclass('storage.objects') is null then
  raise exception 'qa_bootstrap_requires_managed_platform_schema' using errcode='55000';end if;
 if (select count(*) from pg_roles where rolname in ('anon','authenticated','service_role'))<>3 then
  raise exception 'qa_bootstrap_requires_managed_platform_roles' using errcode='55000';end if;
 if exists(select 1 from pg_namespace where nspname in ('vi_ops','vi_ops_stage')) or
    exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','p','v','m','S','f')
      and not exists(select 1 from pg_depend d where d.classid='pg_class'::regclass and d.objid=c.oid and d.deptype='e')) or
    exists(select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public'
      and not exists(select 1 from pg_depend d where d.classid='pg_proc'::regclass and d.objid=p.oid and d.deptype='e')) then
  raise exception 'qa_bootstrap_refuses_existing_application' using errcode='55000';end if;
end$$;
-- Serialize against new users/objects while the temporary foundation trigger
-- is installed and removed inside this same, all-or-nothing transaction.
lock table auth.users,storage.buckets,storage.objects in share row exclusive mode;
do $$begin
 if exists(select 1 from auth.users) or exists(select 1 from storage.buckets) or exists(select 1 from storage.objects) then
  raise exception 'qa_bootstrap_refuses_existing_data' using errcode='55000';end if;
end$$;
`;
 const body=files.map(f=>"\n-- Source: "+f.path+" SHA256 "+f.sha256+"\n"+f.sql).join("\n");
 const end=`
-- Modern hosted projects can have revoked default API privileges. Grant only
-- access to core read APIs for the QA UI; RPCs carry their own reviewed grants.
-- No direct browser writes to any Publisher table are needed for these tests.
revoke all on public.profiles,public.site_settings,public.categories,public.tags,public.articles,
 public.article_tags,public.article_translations,public.article_revisions,public.media,public.activity_logs
 from public,anon,authenticated;
grant usage on schema public to anon,authenticated;
grant select on public.profiles,public.site_settings,public.article_tags,public.article_translations,public.article_revisions,public.media,public.activity_logs to authenticated;
grant select on public.articles,public.categories,public.tags to anon,authenticated;
-- Profile UPDATE exercises the existing native escalation guard; RLS remains.
grant update on public.profiles to authenticated;
-- All app data remains synthetic. No public attestation RPC or embedded keys.
create schema vi_ops_stage;
revoke all on schema vi_ops_stage from public,anon,authenticated,service_role;
create table vi_ops_stage.receipt(singleton boolean primary key check(singleton),project_ref text not null,
 marker uuid not null,source_digest text not null,installed_at timestamptz not null default now());
alter table vi_ops_stage.receipt enable row level security;
revoke all on vi_ops_stage.receipt from public,anon,authenticated,service_role;
insert into vi_ops_stage.receipt(singleton,project_ref,marker,source_digest) values(true,'${projectRef}','${marker}','${digest}');
-- Nothing becomes writable during bootstrap.
do $$begin
 if (select writes_enabled from vi_ops.gate) is distinct from false or
    (select enabled from public.vi_editorial_gate) is distinct from false or
    (select import_enabled from public.vi_distribution_gate) is distinct from false or
    exists(select 1 from auth.users) or exists(select 1 from public.profiles) or
    exists(select 1 from pg_trigger where tgrelid='auth.users'::regclass and tgname='on_auth_user_created' and not tgisinternal) then
  raise exception 'qa_bootstrap_postcheck_failed' using errcode='55000';end if;
 if exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
  where n.nspname in ('public','vi_ops','vi_ops_stage') and c.relkind in ('r','p') and not c.relrowsecurity
   and not exists(select 1 from pg_depend d where d.classid='pg_class'::regclass and d.objid=c.oid and d.deptype='e')) then
  raise exception 'qa_bootstrap_rls_missing' using errcode='55000';end if;
end$$;
notify pgrst, 'reload schema';
commit;
`;
 return {sql:guard+body+end,manifest:{purpose:"blank QA project only, never production",projectRef,marker,sourceDigest:digest,files:files.map(({path,sha256})=>({path,sha256}))}};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [ref,out]=process.argv.slice(2);
 if(!ref||!out){console.error("Usage: node scripts/prepare-operations-staging.mjs <approved-qa-project-ref> <new-output.sql>");process.exitCode=2;}
 else {
  const {sql,manifest}=buildStagingBootstrap({projectRef:ref});
  // Refuse overwriting both files. The generated receipt is only a reference,
  // not a secret or credential; keep the generated project-specific pair private.
  writeFileSync(out,sql,{flag:"wx",mode:0o600});
  writeFileSync(out+".manifest.json",JSON.stringify({...manifest,sqlSha256:hash(sql)},null,2)+"\n",{flag:"wx",mode:0o600});
  console.log("Generated SQL and manifest only. No connection or deployment attempted.");
 }
}
