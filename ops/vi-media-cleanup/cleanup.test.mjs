import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { BUCKET, validateItem, cleanup } from './cleanup.mjs';

const PROJECT = 'abcdefghijklmnopqrst';
const bytes = Buffer.from('synthetic example only');
const sha256 = createHash('sha256').update(bytes).digest('hex');
const now = Date.parse('2026-12-28T12:00:00Z');
const storageId = '7b6fc1a4-b7c4-47db-ad56-8d259f7d94fa';
const updatedAt = '2026-12-22T12:00:00Z';
const item = () => ({
  path: 'vi-tmp/v1/19ccd076-7cb3-435e-8364-bffcdf3b9df3/'+sha256+'.png',
  storageId, updatedAt, bytes: bytes.length, sha256,
  closedAt: '2026-12-23T12:00:00Z', lastSignedUrlExpiresAt: '2026-12-23T12:00:00Z',
  disposition: 'temporary_transport_only', leaseState: 'closed', references: 'none', archiveState:'verified',
  expectedDestinations: ['threads:pt', 'facebook:pt'],
  receipts: ['threads:pt', 'facebook:pt'].map(destination => ({
    destination, state: 'verified', deliveryMode: 'uploaded_native', remoteId: 'synthetic-'+destination,
    confirmedAt: '2026-12-23T10:00:00Z'
  })),
  archivePath: 'original.png'
});
const manifest = (items=[item()]) => ({version:1,projectRef:PROJECT,bucket:BUCKET,items});
function fake(opts={}) {
  let present = true, loads=0, removed=0, downloads=0;
  const file = {id:storageId, name:sha256+'.png', updated_at:updatedAt, metadata:{size:bytes.length}};
  const storage = {
    getBucket: async () => ({data:{id:BUCKET,public:!!opts.public},error:null}),
    from: () => ({
      list: async () => { loads++; return opts.listError ? {error:'list error'} : { data: present ? [{...file,...(opts.changed || (opts.changeOnRead && loads>1) ? {updated_at:'2026-12-24T12:00:00Z'} : {})}] : [],error:null } },
      download: async () => { downloads++; return {data:new Blob([opts.corrupt ? Buffer.alloc(bytes.length) : bytes]),error:null} },
      remove: async paths => { removed++; assert.deepEqual(paths,[item().path]); if(opts.removeError) return {error:'unknown'}; present=false;return {data:[{id:storageId}],error:null} }
    })
  };
  return { storage, counts: () => ({loads,removed,downloads}) };
}
async function run(opts={}, config={}) {
  const root=await mkdtemp(join(tmpdir(),'vi-media-test-'));
  try {
    await writeFile(join(root,'original.png'), config.badArchive ? Buffer.alloc(bytes.length) : bytes);
    if(config.symlink) await symlink(join(root,'original.png'),join(root,'link.png'));
    const f=fake(opts);
    const result=await cleanup({storage:f.storage,projectRef:PROJECT,manifest:config.manifest||manifest(),archiveRoot:root,apply:config.apply||false,now});
    return {result,counts:f.counts()};
  } finally {await rm(root,{recursive:true,force:true})}
}
test('valid contract',()=>assert.equal(validateItem(item(),now),null));
test('legacy path protected even when old',()=>assert.equal(validateItem({...item(),path:'editorial-public/old.png'},now),'protected_path_or_identity'));
test('bad hash protected',()=>assert.equal(validateItem({...item(),sha256:'0'.repeat(64)},now),'protected_path_or_identity'));
test('expired URL retention required',()=>assert.equal(validateItem({...item(),lastSignedUrlExpiresAt:'2026-12-27T12:00:00Z'},now),'retention_or_invalid_dates'));
test('open lease blocks',()=>assert.equal(validateItem({...item(),leaseState:'active'},now),'unclosed_or_unverified'));
test('unknown references block',()=>assert.equal(validateItem({...item(),references:'unknown'},now),'unclosed_or_unverified'));
test('incomplete receipts block',()=>assert.equal(validateItem({...item(),receipts:[item().receipts[0]]},now),'destinations_incomplete'));
test('uncertain result blocks',()=>{const i=item();i.receipts[0].state='uncertain';assert.equal(validateItem(i,now),'receipt_unverified')});
test('URL-only delivery blocks',()=>{const i=item();i.receipts[0].deliveryMode='url_reference';assert.equal(validateItem(i,now),'receipt_unverified')});
test('archive path traversal blocked',()=>assert.equal(validateItem({...item(),archivePath:'../original.png'},now),'archive_path_invalid'));
test('dry run never deletes or downloads remote',async()=>{const x=await run();assert.equal(x.result.entries[0].status,'eligible_pending_remote_sha256');assert.equal(x.counts.removed,0);assert.equal(x.counts.downloads,0)});
test('public bucket denied',async()=>await assert.rejects(run({public:true}),/bucket_not_verified_private/));
test('wrong project manifest denied',async()=>await assert.rejects(run({},{manifest:{...manifest(),projectRef:'wrong'}}),/invalid_manifest/));
test('duplicate manifest rejected before storage writes',async()=>await assert.rejects(run({},{manifest:manifest([item(),item()]),apply:true}),/duplicate_or_invalid_manifest_item/));
test('archive hash mismatch never removes',async()=>{const x=await run({},{badArchive:true,apply:true});assert.equal(x.result.entries[0].status,'archive_mismatch');assert.equal(x.counts.removed,0)});
test('archive symlink rejected',async()=>{const x=await run({},{symlink:true,manifest:manifest([{...item(),archivePath:'link.png'}]),apply:true});assert.equal(x.result.entries[0].status,'archive_mismatch');assert.equal(x.counts.removed,0)});
test('changed remote object never removes',async()=>{const x=await run({changed:true},{apply:true});assert.equal(x.result.entries[0].status,'object_changed');assert.equal(x.counts.removed,0)});
test('remote checksum mismatch never removes',async()=>{const x=await run({corrupt:true},{apply:true});assert.equal(x.result.entries[0].status,'remote_content_mismatch');assert.equal(x.counts.removed,0)});
test('remote change between checks prevents removal',async()=>{const x=await run({changeOnRead:true},{apply:true});assert.equal(x.result.entries[0].status,'identity_or_archive_changed');assert.equal(x.counts.removed,0)});
test('verified transport copy deleted exactly once in simulated apply',async()=>{const x=await run({},{apply:true});assert.equal(x.result.bytesRemoved,bytes.length);assert.equal(x.result.entries[0].status,'removed_verified');assert.equal(x.counts.removed,1)});
test('uncertain delete stops without retry',async()=>{const x=await run({removeError:true},{apply:true});assert.equal(x.result.entries[0].status,'remove_uncertain_stop');assert.equal(x.result.bytesRemoved,0);assert.equal(x.counts.removed,1)});
test('list error fails closed',async()=>{const x=await run({listError:true},{apply:true});assert.equal(x.result.entries[0].status,'verification_error_stop');assert.equal(x.counts.removed,0)});
