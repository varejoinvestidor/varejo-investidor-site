import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import test from 'node:test';
const legacy=readFileSync('supabase/review/20261230_operational_center.sql','utf8');
const v2=readFileSync('supabase/review/20261231_operational_center_v2.sql','utf8');
const body=(src,fn)=>src.slice(src.indexOf(`function public.${fn}(`)).match(/as \$\$([\s\S]*?)end\$\$;/)[1]+'end';
const md5=x=>createHash('md5').update(x).digest('hex');
test('incremental migration is bound to the unchanged prior RPC revisions and closed gate',()=>{
 for(const name of ['vi_ops_command','vi_ops_snapshot']) assert.ok(v2.includes(md5(body(legacy,name))),name);
 assert.ok(v2.includes('ops_v2_requires_closed_gate'));
 assert.doesNotMatch(v2,/update\s+vi_ops\.gate\s+set\s+writes_enabled\s*=\s*true/i);
 assert.doesNotMatch(v2,/\b(?:insert\s+into|update|delete\s+from)\s+public\.vi_distribution_observations\b/i);
 assert.match(v2,/revoke all on vi_ops\.quota_policy from public,anon,authenticated,service_role/);
});
test('legacy approval, receipt, scope and replay protections remain in reserve command',()=>{
 const original=body(legacy,'vi_ops_command'),next=body(v2,'vi_ops_command');
 for(const token of ['stale_route','transfer_not_eligible','native_reconciliation_required','replay_conflict','ops_write_disabled','not_reservable_reconcile','vi_ops.dest_allowed','vi_ops.approval','vi_ops.require_write','d.stamp<=(select max(c.claimed_at)']) {
  if(original.includes(token)) assert.ok(next.includes(token),token);
 }
 assert.match(next,/require_free_resource\(p_target,r.owner_id,d.network,r.environment\)/);
 assert.match(next,/claim_quota\(p_target,d.network,d.account_key,r.tz,auth.uid\(\),r.slot_start,r.slot_end\)/);
 assert.match(v2,/pg_advisory_xact_lock_shared\(97542\)/);
 assert.match(v2,/k='tela2:unknown' then perform pg_advisory_xact_lock\(97542\)/);
 assert.match(v2,/resource_cooldown/);
 assert.match(v2,/c\.claimed_at>=stamp-interval '24 hours'/);
 assert.match(v2,/rolling_window_active/);
});
test('snapshot v2 applies selected view before bounded pagination; legacy entrypoint delegates',()=>{
 assert.match(v2,/work as materialized \(select \* from work_all w where p_view/);
 assert.match(v2,/dest as materialized \(select \* from dest_all d where p_view/);
 assert.match(v2,/'pagination',jsonb_build_object\('work_total',\(select count\(\*\) from work\),'destination_total',\(select count\(\*\) from dest\)\)/);
 assert.match(v2,/'last_recorded_at',greatest\(\(select max\(updated_at\) from work_all\)/);
 assert.match(v2,/public\.vi_ops_snapshot_v2\(p_module,p_locale,p_status,p_search,p_page,p_from,p_to,p_owner,p_network,p_format,p_dest_status,'all'\)/);
 assert.match(v2,/slot_end<now\(\) and d.status in \('draft','planned','ready','reserved'\)/);
});
