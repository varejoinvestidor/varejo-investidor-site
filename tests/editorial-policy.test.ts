import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {canEnterEditorial,canManageEditorial,parseEditorialScopes} from '../src/publisher/editorial/policy';
import {accessDecision} from '../src/publisher/admin/access';
import {adminWorkspaces} from '../src/publisher/admin/workspace';

test('only approved dedicated identity can enter; no session/profile/gate is deny',()=>{
 assert.equal(canEnterEditorial({user:true,profile:false,approved:true,enabled:true}),true);
 for(const x of [{user:false,profile:false,approved:true,enabled:true},{user:true,profile:true,approved:true,enabled:true},{user:true,profile:false,approved:false,enabled:true},{user:true,profile:false,approved:true,enabled:false}])assert.equal(canEnterEditorial(x),false);
});
test('direction only grants, and restricted page hidden outside Equipe',()=>{
 for(const r of ['editor','author','reviewer',null])assert.equal(canManageEditorial(r,'equipe'),false);
 for(const v of ['socio','lider','afiliado',null])assert.equal(canManageEditorial('admin',v),false);
 assert.equal(canManageEditorial('admin','equipe'),true);
 assert.equal(accessDecision('/admin/editorial-acessos','editor','equipe').allowed,false);
 assert.ok(adminWorkspaces('admin','equipe').flatMap(w=>w.items).find(x=>x.href==='/admin/editorial-acessos'));
 assert.ok(!adminWorkspaces('editor','equipe').flatMap(w=>w.items).find(x=>x.href==='/admin/editorial-acessos'));
});
test('no wildcard, hidden Harpia, privilege expansion, duplicate or extra payload',()=>{
 const ok={network:'facebook',account_key:'facebook-pt',locale:'pt',operation:'receipt'};
 assert.equal(parseEditorialScopes(JSON.stringify([ok])).length,1);
 for(const x of [{...ok,network:'whatsapp',account_key:'whatsapp-harpia-pt'},{...ok,network:'whatsapp',account_key:'WHATSAPP-HARPIA-PT'},{...ok,locale:'*'},{...ok,account_key:'*'},{...ok,operation:'publish'},{...ok,secret:'fixture'}])assert.throws(()=>parseEditorialScopes(JSON.stringify([x])));
 assert.throws(()=>parseEditorialScopes(JSON.stringify([ok,ok])));
 assert.equal(parseEditorialScopes(JSON.stringify([{...ok,network:"whatsapp",account_key:"whatsapp-lobo-fixture"}])).length,1);
 assert.equal(parseEditorialScopes(JSON.stringify([{network:'site',account_key:'publisher',locale:'pt',operation:'article_draft'}])).length,1);
});
test('server routes require authenticated scoped RPC; legacy Admin requires profile',()=>{
 const route=fs.readFileSync('app/admin/editorial/page.tsx','utf8'),admin=fs.readFileSync('app/admin/(protected)/layout.tsx','utf8'),actions=fs.readFileSync('src/publisher/editorial/actions.ts','utf8');
 assert.match(route,/!user\)redirect\("\/admin\/login\?returnTo=\/admin\/editorial"\)/);
 assert.match(route,/supabase\.rpc\("vi_editorial_workspace"/);
 assert.match(route,/!supabase\|\|profile\|\|!enabled/);
 assert.match(admin,/if \(!profile\)/);
 assert.match(actions,/s\.user&&!s\.profile&&process\.env\.VI_EDITORIAL_ACCESS_ENABLED==="1"/);
 for(const rpc of ['vi_editorial_record_receipt','vi_editorial_save_article','vi_editorial_configure'])assert.ok(actions.includes('rpc("'+rpc+'"'));
 assert.match(actions,/requireAdminPassword/);
 assert.doesNotMatch(actions,/\.from\("profiles"\)\.upsert/);
});
