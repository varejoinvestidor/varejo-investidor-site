import React from "react";
import test from "node:test";
import assert from "node:assert/strict";
import {renderToStaticMarkup} from "react-dom/server";
import {readFileSync} from "node:fs";
import {accessOverview,parseAccessDirectory,parseAccessModules} from "../src/publisher/editorial/accessOverview";
import {EditorialAccessOverview} from "../src/publisher/editorial/AccessOverview";

const a="00000000-0000-0000-0000-000000000001",b="00000000-0000-0000-0000-000000000002",c="00000000-0000-0000-0000-000000000003";
const receipt={network:"facebook",account_key:"fixture-fb",locale:"pt",operation:"receipt"};
const article={network:"site",account_key:"publisher",locale:"pt",operation:"article_draft"};
const source={enabled:false,agents:[
 {user_id:a,label:"Fixture Harpia",enabled:true,scopes:[receipt,article],approved_email:"do-not-render@example.test",password:"SECRET_FIXTURE"},
 {user_id:b,label:"Fixture Muse",enabled:true,scopes:[receipt],token:"SECRET_TOKEN"},
 {user_id:c,label:"Fixture pausada",enabled:false,scopes:[receipt]}
],audit:[]};
const directory=parseAccessDirectory(source)!;
const modules=parseAccessModules([{user_id:a,module:"articles"},{user_id:a,module:"distribution"},{user_id:b,module:"distribution"},{user_id:c,module:"production"}])!;
test("direction inventory preserves configured approvals without exposing secret fields",()=>{
 assert.ok(directory);assert.equal(directory.agents.length,3);
 assert.doesNotMatch(JSON.stringify(directory),/SECRET|approved_email|do-not-render/);
 const info=accessOverview(directory,modules,false);
 assert.equal(info.accessConfigured,false);
 assert.equal(info.approved,2);assert.equal(info.validConfigured,2);
 assert.equal(info.moduleCount,4);assert.equal(info.shared.length,1);
 assert.deepEqual(info.shared[0].owners.map(x=>x.label),["Fixture Harpia","Fixture Muse"]);
 assert.equal(info.unlinked,0);
 assert.equal(accessOverview({...directory,enabled:true},modules,false).accessConfigured,false);
 assert.equal(accessOverview(directory,modules,true).accessConfigured,false);
 assert.equal(accessOverview({...directory,enabled:true},modules,true).accessConfigured,true);
});
test("invalid, unknown, duplicate and unlinked data fail closed or remain N/D",()=>{
 assert.equal(parseAccessDirectory({...source,enabled:"false"}),null);
 assert.equal(parseAccessDirectory({...source,agents:[source.agents[0],source.agents[0]]}),null);
 assert.equal(parseAccessModules([{user_id:a,module:"financial"}]),null);
 assert.equal(parseAccessModules([{user_id:a,module:"articles"},{user_id:a,module:"articles"}]),null);
 const invalid=parseAccessDirectory({...source,agents:[{...source.agents[0],scopes:[{network:"whatsapp",account_key:"whatsapp-harpia-pt",locale:"pt",operation:"receipt"}]}]})!;
 const info=accessOverview(invalid,modules,false);
 assert.equal(info.validConfigured,0);assert.equal(info.shared.length,0);assert.equal(info.unlinked,2);
 assert.deepEqual(info.identities[0].moduleWithoutScope,["articles"]);
 const absent=accessOverview(directory,null,false);
 assert.equal(absent.moduleCount,null);assert.equal(absent.unlinked,null);
 assert.equal(absent.identities[0].grants,null);
});
test("read-only server markup is truthful, expandable and contains no forms or secret fields",()=>{
 const html=renderToStaticMarkup(<EditorialAccessOverview directory={directory} modules={modules} applicationEnabled={false}/>);
 for(const term of ["Prontidão dos acessos","Acesso editorial não liberado","Fixture Harpia","Fixture Muse","Escopos de recibo compartilhados","Configuração".toLowerCase()])assert.ok(html.toLowerCase().includes(term.toLowerCase()),term);
 assert.match(html,/<details/);assert.doesNotMatch(html,/<form|<input|<button|SECRET|do-not-render/);
 const nd=renderToStaticMarkup(<EditorialAccessOverview directory={directory} modules={null} applicationEnabled={false}/>);
 assert.match(nd,/N\/D não significa ausência de permissões/);
 const divergent=renderToStaticMarkup(<EditorialAccessOverview directory={{...directory,enabled:true}} modules={modules} applicationEnabled={false}/>);
 assert.match(divergent,/chamadas diretas autorizadas podem continuar disponíveis/);
 const empty=renderToStaticMarkup(<EditorialAccessOverview directory={{enabled:false,agents:[],audit:[]}} modules={[]} applicationEnabled={false}/>);
 assert.match(empty,/Nenhuma identidade editorial cadastrada/);
});
test("page queries directory after direction gate, never activates configuration or mutations on read",()=>{
 const page=readFileSync("app/admin/(protected)/editorial-acessos/page.tsx","utf8");
 assert.ok(page.indexOf("if(!profile||!canManageEditorial")<page.indexOf('rpc("vi_editorial_directory")'));
 assert.match(page,/!applicationEnabled\?<p[^>]*>Somente leitura/);
 assert.match(page,/ops\?\.admin\?parseAccessModules/);
 assert.doesNotMatch(page,/rpc\("vi_editorial_configure"|update\(|\.insert\(|\.delete\(/);
 const actions=readFileSync("src/publisher/editorial/actions.ts","utf8");
 for(const name of ["configureEditorialAgent","inviteEditorialIdentity"]){
  const s=actions.slice(actions.indexOf("function "+name),actions.indexOf("\n}",actions.indexOf("function "+name)));
  assert.match(s,/VI_EDITORIAL_ACCESS_ENABLED!=="1"/);assert.match(s,/requireAdminPassword/);
 }
});
