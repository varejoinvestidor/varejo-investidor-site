import test from "node:test";
import assert from "node:assert/strict";
import {publicPtGroupUrl} from "../src/partners/publicGroupPolicy";
import {SUPPORTED_LOCALES} from "../src/i18n/locales";
const fixture={groups:{pt:"https://chat.whatsapp.com/exampleInvite12345",en:"https://chat.whatsapp.com/anotherExample12345"},prompts:["never expose"]};
test("exact Portuguese only, no fallback to all other supported locales",()=>{
 assert.equal(publicPtGroupUrl("pt",fixture),fixture.groups.pt);
 for(const lang of SUPPORTED_LOCALES.filter(x=>x!=="pt"))assert.equal(publicPtGroupUrl(lang,fixture),null);
 assert.equal(publicPtGroupUrl("pt-BR",fixture),null);
});
test("disallow wrong host, redirects, query, credentials and empty invites",()=>{
 for(const u of ["https://evil.example/abcde12345","https://chat.whatsapp.com.evil.example/abcde12345","http://chat.whatsapp.com/abcde12345","https://chat.whatsapp.com/abcde12345?q=token","https://user@chat.whatsapp.com/abcde12345","https://chat.whatsapp.com/","javascript:alert(1)"])assert.equal(publicPtGroupUrl("pt",{groups:{pt:u}}),null);
 assert.equal(publicPtGroupUrl("pt",{groups:{en:fixture.groups.en}}),null);
});
