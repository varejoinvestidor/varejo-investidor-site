import React from "react";
import test from "node:test";
import assert from "node:assert/strict";
import {renderToStaticMarkup} from "react-dom/server";
import {financeLocales,attributedCheckoutUrl,attributedLocale} from "../src/partnership/finance/attribution";
import {summarizeSales} from "../src/partnership/lastlink/salesReport";
import {collectSubscriptionReport} from "../src/partnership/lastlink/subscriptionReport";
import {rankAffiliateSnapshot} from "../src/partnership/lastlink/affiliateCsv";
import {rankLinkedCharges} from "../src/partnership/finance/linkedRanking";
import {collectStripeBalance,collectStripeCatalog,collectStripeSubscriptions,stripeRange,stripeMinorAmount} from "../src/partnership/finance/stripeReport";
import {FinanceDashboard} from "../src/partnership/finance/dashboard";
import {canAccessPartnershipRestricted} from "../src/publisher/permissions";
const range={from:"2026-12-01",to:"2026-12-26"};
const money=(amountCents:number)=>({currency:"BRL",amountCents});
const sale=(i:number,patch:Record<string,unknown>={})=>({saleId:"sale-private-"+i,status:"approved",soldAt:"2026-12-02T00:30:00Z",saleType:i===2?"Renovação":"Nova venda",buyer:{email:"private-buyer@example.test",name:"PRIVATE BUYER"},products:[{title:"Elite",amount:money(10000)}],amounts:{grossAmount:money(10000),creatorCommission:money(8000),affiliateCommission:money(2000)},partners:{affiliate:{email:"affiliate-private@example.test"}},billing:{recurrenceMonths:1},...patch});
const summary=(count:number)=>({approved:{count,amount:money(count*8000)},pending:{count:0,amount:money(0)},lost:{count:0,amount:money(0)}});
test("24 locales create distinct tagged approved URLs; preserve another attribution and reject unknown locale",()=>{
 assert.equal(financeLocales.length,24);const original="https://buy.stripe.com/known";const urls=financeLocales.map(l=>attributedCheckoutUrl(original,l));
 assert.equal(new Set(urls).size,24);
 for(const [i,u] of urls.entries()){const url=new URL(u);assert.equal(url.origin+url.pathname,original);assert.equal(url.searchParams.get("client_reference_id"),"vi_elite_"+financeLocales[i]);assert.equal(attributedLocale(url.searchParams.get("utm_source"),url.searchParams.get("utm_campaign")),financeLocales[i]);}
 assert.equal(attributedCheckoutUrl(original,"bogus"),original);assert.equal(attributedCheckoutUrl(original+"?utm_source=affiliate","pt"),original+"?utm_source=affiliate");assert.equal(attributedCheckoutUrl("https://example.com/pay","pt"),"https://example.com/pay");assert.equal(attributedLocale("private@example.test","vi_elite_en"),null);
});
test("sales ranking groups same official affiliate without exposing email, counts unknown separately, records actual language and currency",()=>{
 const r=summarizeSales([sale(1,{utm:{source:"varejoinvestidor",name:"vi_elite_pt"},international:{displayCurrency:"JPY",buyerCountry:"JP"}}),sale(2,{utm:{source:"varejoinvestidor",name:"vi_elite_hi"},products:[{title:"Elite",amount:money(7000)},{title:"Formação",amount:money(3000)}]}),sale(3,{partners:{affiliate:{email:"x***@example.test"}},international:{displayCurrency:"EUR",buyerCountry:"FR"},utm:{source:"external",name:"vi_elite_fr"}})],summary(3),range);
 assert.equal(r.affiliateRanking.length,1);assert.equal(r.affiliateRanking[0].count,2);assert.equal(r.affiliateRanking[0].newCount,1);assert.equal(r.affiliateRanking[0].renewalCount,1);assert.equal(r.affiliateUnresolved,1);assert.equal(r.lineCovered,3);assert.equal(r.productLines.reduce((a,b)=>a+b.gross,0),30000);
 assert.equal(r.locales.find(x=>x.label==="hi")?.count,1);assert.equal(r.locales.find(x=>x.label==="Não atribuído")?.count,1);assert.equal(r.currencies.find(x=>x.label==="JPY")?.count,1);assert.ok(!JSON.stringify(r).includes("@"));assert.ok(!JSON.stringify(r).includes("sale-private"));
});
test("product lines are not allocated when line totals fail to reconcile",()=>{
 const r=summarizeSales([sale(1,{products:[{title:"Elite",amount:money(6000)},{title:"Formação",amount:money(3000)}]})],summary(1),range);
 assert.equal(r.approved.gross,10000);assert.equal(r.lineCovered,0);assert.equal(r.productLines.length,0);assert.equal(r.products[0].label,"Elite + Formação");
});
test("Lastlink date-only midnight UTC renewal is not moved to previous day",async()=>{
 const s=await collectSubscriptionReport(async()=>({data:[{subscriptionId:"s",status:"ACTIVE",createdAt:"2026-11-01T12:00:00Z",nextBillingAt:"2026-12-26T00:00:00Z"}],nextCursor:null}),100,{...range,asOf:range.to});
 assert.equal(s.dueBuckets.overdue,0);assert.equal(s.dueBuckets.next7,1);
});
test("CSV cumulative rank stays inside one snapshot",()=>{
 const base={status:"Ativo" as const,commission_bps:3000,created_at_source:"2026-01-01",total_commission_cents:1000,sales_count:2};
 const r=rankAffiliateSnapshot([{...base,affiliate_ref:"abc",product:"Elite"},{...base,affiliate_ref:"abc",product:"Formação"},{...base,affiliate_ref:"def",product:"Elite"}]);assert.equal(r[0].sales,4);assert.equal(r[0].commission,2000);assert.equal(r[0].products.length,2);
});
test("history linked rankings exclude test, refunds, and automatic identity; currencies separate and leader not paid commission",()=>{
 const p=[{id:"a",name:"Afiliado interno A",kind:"affiliate",email:"dont@example.test"},{id:"l",name:"Líder interno",kind:"leader"}];
 const o={id:"r",partner_id:"a",leader_id:"l",product:"Elite",paid_at:"2026-12-01",status_raw:"approved",is_test:false,link_status:"manual",currency:"BRL",gross_amount:"100.25",affiliate_commission:"30.07",renewal:false};
 const result=rankLinkedCharges([o,{...o,id:"s",currency:"USD",gross_amount:30,renewal:true},{...o,id:"t",is_test:true},{...o,id:"u",refunded:true},{...o,id:"v",link_status:"linked"},{...o,id:"w",leader_id:null,product:"Select"}],p);
 assert.equal(result.approved,4);assert.equal(result.unlinked,1);assert.equal(result.leaderUnlinked,1);assert.equal(result.affiliates.length,2);assert.equal(result.leaders.length,2);assert.equal(result.affiliates.find(r=>r.currency==="BRL")?.gross,20050);assert.ok(!JSON.stringify(result).includes("dont@"));assert.throws(()=>rankLinkedCharges([o,o],p));
});
const t=stripeRange(range.from,range.to);
const tr=(id:string,currency:string,amount:number,fee:number,category:string)=>({id:"txn_"+id,object:"balance_transaction",currency,amount,fee,net:amount-fee,created:t.start+60,status:"available",reporting_category:category,balance_type:"payments",source:"private_source",description:"PRIVATE CUSTOMER"});
test("Stripe balance reconciles by currency and category, keeps payout and refund apart; no private fields",async()=>{
 const data=[tr("1","usd",2000,100,"charge"),tr("2","usd",-1000,0,"payout"),tr("3","usd",-200,0,"refund"),tr("4","jpy",300,0,"charge")];
 const r=await collectStripeBalance(t,async cursor=>cursor?{object:"list",data:data.slice(2),has_more:false}:{object:"list",data:data.slice(0,2),has_more:true});
 assert.equal(r.count,4);assert.equal(r.currencies.find(x=>x.currency==="USD")?.net,700);assert.equal(r.currencies.find(x=>x.currency==="JPY")?.net,300);assert.ok(r.categories.some(c=>c.category==="payout"));assert.ok(!JSON.stringify(r).includes("PRIVATE"));assert.ok(!JSON.stringify(r).includes("txn_"));assert.equal(r.months[0].month,"2026-12");assert.match(stripeMinorAmount(300,"JPY"),/300/);
});
test("Stripe incomplete or duplicate responses fail closed",async()=>{
 const a=tr("1","usd",2000,100,"charge");
 await assert.rejects(collectStripeBalance(t,async()=>({object:"list",data:[a,a],has_more:false})));
 await assert.rejects(collectStripeBalance(t,async()=>({object:"list",data:[{...a,net:0}],has_more:false})));
 await assert.rejects(collectStripeBalance(t,async()=>({object:"list",data:[a],has_more:true}),1));
 await assert.rejects(collectStripeBalance(t,async()=>({object:"list",data:[{...a,created:t.end}],has_more:false})));
});
test("Stripe mode segregation and official product catalog; statuses not treated as churn",async()=>{
 const catalog=await collectStripeCatalog(async()=>({object:"list",has_more:false,data:[{id:"prod_test1",name:"Elite test",livemode:false}]}),false);
 const row={id:"sub_test1",livemode:false,status:"active",cancel_at_period_end:true,customer:"private-customer",items:{data:[{price:{product:"prod_test1"}}],has_more:false}};
 const r=await collectStripeSubscriptions(async()=>({object:"list",has_more:false,data:[row]}),false,100,catalog);
 assert.equal(r.byStatus.active,1);assert.equal(r.activeWithCancel,1);assert.equal(r.products[0].label,"Elite test");assert.equal(r.churn,null);assert.equal(r.mrr,null);assert.ok(!JSON.stringify(r).includes("private-customer"));
 await assert.rejects(collectStripeSubscriptions(async()=>({object:"list",has_more:false,data:[row]}),true));
});
test("Global Admin is restricted and test data is labeled; no real Stripe KPI inferred",async()=>{
 assert.equal(canAccessPartnershipRestricted("admin"),true);assert.equal(canAccessPartnershipRestricted("editor"),false);
 const r=summarizeSales([sale(1)],summary(1),range);
 const stripe=await collectStripeBalance(t,async()=>({object:"list",has_more:false,data:[tr("1","usd",2000,100,"charge")]}));
 const html=renderToStaticMarkup(<FinanceDashboard now={range.to} {...range} valid mode="test" lastlink={r} subs={null} stripe={stripe} stripeSubs={null} llState="OK" llSubState="N/D" stripeState="OK" stripeSubState="N/D"/>);
 for(const tag of ["Financeiro global","Ranking comercial de afiliados","Ranking nominal e líderes","Cadastro","Retenção","TESTE","N/D","não são somados"])assert.ok(html.includes(tag),tag);assert.ok(!html.includes("private-buyer"));assert.ok(!html.includes("txn_"));
});
