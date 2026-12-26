import test from 'node:test';import assert from 'node:assert/strict';import {parseAccessFields,dueBucket,reviewHint,suffixCollision,validDate,brtDate} from '../src/partnership/elite-access/model.ts';
const row={phone_last4:'0123',locale:'pt',provider:'lastlink',expires_on:'2026-12-26',review_state:'conferir'};
test('only four digits, including leading zero, and validated language/provider',()=>{assert.deepEqual(parseAccessFields(row),row);for(const suffix of ['123','12345','+551199900123','12a3',' 1234'])assert.equal(parseAccessFields({...row,phone_last4:suffix}),null);assert.equal(parseAccessFields({...row,locale:'unknown'}),null);assert.equal(parseAccessFields({...row,provider:'unknown'}),null);});
test('unknown data is not expired and no confirmed status without date',()=>{assert.equal(parseAccessFields({...row,expires_on:''}).expires_on,null);assert.equal(parseAccessFields({...row,expires_on:'2026-02-31'}),null);assert.equal(parseAccessFields({...row,expires_on:null,review_state:'retirada_confirmada'}),null);assert.equal(dueBucket({...row,expires_on:null},'2026-12-26'),'sem_data');assert.equal(validDate('2027-02-29'),false);});
test('expiry buckets are disjoint and BRT uses correct day',()=>{assert.equal(dueBucket(row,'2026-12-26'),'hoje');assert.equal(dueBucket(row,'2026-12-27'),'vencidas');assert.equal(dueBucket(row,'2026-12-19'),'proximos_7');assert.equal(dueBucket(row,'2026-12-18'),'futuras');assert.equal(dueBucket({...row,review_state:'retirada_confirmada'},'2026-12-27'),'retirada');assert.equal(brtDate(new Date('2026-12-27T01:00:00Z')),'2026-12-26');});
test('provider policies are distinct and never imply automatic removal by the register',()=>{assert.match(reviewHint(row,'2026-12-26'),/retirada automática/);assert.match(reviewHint({...row,provider:'stripe'},'2026-12-26'),/retirar manualmente/);assert.match(reviewHint({...row,expires_on:null},'2026-12-26'),/não remover/);});
test('same suffix is not unique and never merged',()=>{assert.equal(suffixCollision([{...row,id:'a'},{...row,id:'b'}],row),true);assert.equal(suffixCollision([{...row,id:'a'},{...row,id:'b',locale:'en'}],row),false);});

import {ACCESS_BUCKETS,ACCESS_PAGE_SIZE,accessListFilters,accessListHref,loadAccessList,collisionKey,assessCollisions,pageBounds} from '../src/partnership/elite-access/list.ts';
test('pagination clamps invalid page and preserves safe filters in edit redirects',()=>{
 const filters=accessListFilters({locale:'pt',provider:'stripe',bucket:'hoje',page:'999999999999999999'});
 assert.deepEqual(filters,{locale:'pt',provider:'stripe',bucket:'hoje',page:1});
 const clamped=pageBounds(99999,51);
 assert.equal(clamped.page,3);assert.equal(clamped.from,50);assert.equal(clamped.to,74);
 assert.equal(accessListHref({...filters,page:2},'saved'),'/admin/partnership/elite-access?locale=pt&provider=stripe&bucket=hoje&page=2&result=saved');
 assert.equal(accessListFilters({locale:'or(evil)',provider:'other',bucket:' ',page:'-1'}).page,1);
});
test('collision global cannot falsely classify incomplete lookup',()=>{
 const candidate={...row,id:'sample'};
 const key=collisionKey(candidate);
 assert.equal(assessCollisions([candidate],[candidate],25,false).get(key),'unknown');
 assert.equal(assessCollisions([candidate],[candidate,candidate],25,false).get(key),'repeated');
 assert.equal(assessCollisions([candidate],[candidate],1,true).get(key),'unknown');
 assert.equal(assessCollisions([candidate],[candidate],1,false).get(key),'unique');
});
function mockClient(rows,options={}) {
 const calls=[];
 const client={from(table){
   assert.equal(table,'elite_access_registry');
   let subset=rows.slice(),head=false,exact=false,selection='',start=0,end=Infinity,orders=[];
   const query={
    select(fields,opts={}){selection=fields;head=Boolean(opts.head);exact=opts.count==='exact';return this;},
    eq(field,value){subset=subset.filter(r=>r[field]===value);return this;},
    neq(field,value){subset=subset.filter(r=>r[field]!==value);return this;},
    is(field,value){return this.eq(field,value)},
    lt(field,value){subset=subset.filter(r=>r[field]!==null&&r[field]<value);return this;},
    gt(field,value){subset=subset.filter(r=>r[field]!==null&&r[field]>value);return this;},
    lte(field,value){subset=subset.filter(r=>r[field]!==null&&r[field]<=value);return this;},
    order(field){orders.push(field);return this;},
    range(from,to){start=from;end=to;return this;},
    or(filter){
      const keys=new Set([...filter.matchAll(/and\(phone_last4.eq.(\d{4}),locale.eq.([a-z]+),provider.eq.([a-z]+)\)/g)].map(m=>m.slice(1).join(':')));
      subset=subset.filter(r=>keys.has(collisionKey(r)));return this;
    },
    then(resolve){
      calls.push({selection,head,start,end,count:subset.length,orders});
      if(options.countError&&head)return resolve({data:null,error:{message:'Unavailable'},count:null});
      if(options.collisionError&&selection==='phone_last4,locale,provider')return resolve({data:null,error:{message:'Unavailable'},count:null});
      if(orders.length)subset.sort((a,b)=>(a.expires_on??'9999').localeCompare(b.expires_on??'9999')||a.id.localeCompare(b.id));
      return resolve({data:head?null:subset.slice(start,end+1),count:exact?subset.length:null,error:null});
    }
   };return query;
 }};
 return {client,calls};
}
const dataRows=Array.from({length:60},(_,i)=>({...row,id:String(i).padStart(3,'0'),phone_last4:String(i).padStart(4,'0'),expires_on:['2026-12-25','2026-12-26','2026-12-28','2027-01-05',null,'2026-12-20'][i%6],review_state:i%6===5?'retirada_confirmada':'conferir',provider:i%2===0?'stripe':'lastlink',locale:i%3===0?'en':'pt',checked_at:null,updated_at:'2026-12-26T20:00:00Z'}));
test('database reads at most one 25-row page; global bucket counts and collision across pages',async()=>{
 const rows=dataRows.map(r=>({...r}));
 // Two subscribers with same phone suffix, locale, provider but dates far
 // apart: one expires on first page, another on last. Never merge them.
 rows[4]={...rows[4],phone_last4:rows[0].phone_last4,locale:rows[0].locale,provider:rows[0].provider};
 const {client,calls}=mockClient(rows);
 const list=await loadAccessList(client,accessListFilters({page:'1'}),'2026-12-26');
 assert.equal(list.error,false);
 assert.equal(list.total,60);
 assert.equal(list.rows.length,ACCESS_PAGE_SIZE);
 for(const bucket of ACCESS_BUCKETS)assert.equal(list.globalCounts[bucket],rows.filter(r=>dueBucket(r,'2026-12-26')===bucket).length);
 assert.equal(list.collisions.get(collisionKey(rows[0])),'repeated');
 assert.equal(calls.filter(c=>!c.head&&c.selection.includes('updated_at')).length,1);
 assert.deepEqual(calls.find(c=>!c.head&&c.selection.includes('updated_at')).orders,['expires_on','id']);
 assert.equal(calls.find(c=>!c.head&&c.selection.includes('updated_at')).end,24);
 assert.equal(calls.some(c=>!c.head&&c.end===Infinity),false);
 const filtered=await loadAccessList(client,accessListFilters({locale:'pt',provider:'stripe',bucket:'proximos_7',page:'90'}),'2026-12-26');
 const expected=rows.filter(r=>r.locale==='pt'&&r.provider==='stripe'&&dueBucket(r,'2026-12-26')==='proximos_7');
 assert.equal(filtered.error,false);
 assert.equal(filtered.filteredTotal,expected.length);
 assert.equal(filtered.total,60);
 assert.deepEqual(filtered.globalCounts,list.globalCounts);
});
test('database failure does not display zero subscriptions or classify collision as unique',async()=>{
 const failed=await loadAccessList(mockClient(dataRows,{countError:true}).client,accessListFilters({}),'2026-12-26');
 assert.equal(failed.error,true);assert.equal(failed.total,null);
 const collisionFailed=await loadAccessList(mockClient(dataRows,{collisionError:true}).client,accessListFilters({}),'2026-12-26');
 assert.equal(collisionFailed.error,false); assert.ok(collisionFailed.rows.length>0); assert.ok([...collisionFailed.collisions.values()].every(v=>v==='unknown'));
});
