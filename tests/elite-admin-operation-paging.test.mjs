import test from 'node:test';
import assert from 'node:assert/strict';
import {parseOperationSearch,parseOperationPage,operationPageHref,selectOperationPage,matchOperation} from '../src/elite/admin/operationPaging.ts';
import {sortAdminOperations} from '../src/elite/admin/sortOperations.ts';
const rows=Array.from({length:30},(_,n)=>({id:String(n),status:n%7===0?'active':'closed',signal_number:n%2===0?4510+n:4510,asset:n%3===0?'AUD/JPY':'XAU/USD',traded_on:n%5===0?'3030-01-01':`2026-12-${String(n+1).padStart(2,'0')}`,report_month:'Dezembro/2026'}));
test('client pagination uses old ordering and match semantics server-side for complete index',()=>{
  const expected=sortAdminOperations(rows);
  const first=selectOperationPage(rows,'',1);
  const second=selectOperationPage(rows,'',2);
  const third=selectOperationPage(rows,'',3);
  assert.deepEqual([...first.selected,...second.selected,...third.selected],expected);
  assert.equal(first.page.filteredTotal,30);
  assert.equal(first.page.pages,3);
  assert.equal(selectOperationPage(rows,'',999).page.page,3);
  assert.equal(selectOperationPage(rows,'aud/jpy',1).page.filteredTotal,10);
  assert.equal(selectOperationPage(rows,'4.510',1).page.filteredTotal,rows.filter(r=>r.signal_number===4510).length);
  assert.equal(selectOperationPage(rows,'/usd',1).page.filteredTotal,20); 
  assert.equal(matchOperation(rows[0],'aud'),true);
});
test('month path and search encoded in page URL without dropping query',()=>{
 assert.equal(parseOperationPage('9007199254740992'),1);
 assert.equal(parseOperationSearch('  AUD/JPY '),'AUD/JPY');
 assert.equal(operationPageHref(2,'AUD/JPY','/admin/relatorio-elite/meses/2026-12'),'/admin/relatorio-elite/meses/2026-12?q=AUD%2FJPY&page=2#sinais-salvos');
});

import {buildEliteAdminPerformanceSnapshot} from '../src/elite/admin/performanceSnapshot.ts';
import {computeTraderPerformance,buildPeriodDailyTrend} from '../src/elite/traderPerformance.ts';
import {buildCumulativePipsLine,buildMonthlyPipsBars,buildTradeOutcomePie,downsampleLinePoints,filterOperationsByYear,filterMonthlyByYear} from '../src/elite/chartSeries.ts';
import {resolveOperationPips} from '../src/elite/resolveOperationPips.ts';
test('server performance projection preserves original full-basis pips and year controls but omits price fields',()=>{
 const operations=Array.from({length:200},(_,i)=>({...rows[i%rows.length],id:String(i),status:i%9===0?'active':'closed',asset:i%2===0?'BTC/USD':'AUD/JPY',direction:'Compra',entry_price:1.234567,take_price:1.245678,stop_price:1.223456,show_public:i%10!==0,result_pips: i%2===0?-113.4:323.7,result_label:'manual histórico',close_outcome:'manual',report_month:i%2===0?'Novembro/2025':'Dezembro/2026',traded_on:i%2===0?'2025-11-10':'2026-12-15',sort_order:i,updated_label:'Atualizado'}));
 const monthly=[{id:'2025',year:2025,month_index:10,month_label:'Novembro',pips:123.4,signals:10,result_label:'+123.4',status_label:'Finalizado',assets:['BTC/USD']},{id:'2026',year:2026,month_index:11,month_label:'Dezembro',pips:432.1,signals:20,result_label:'+432.1',status_label:'Finalizado',assets:['AUD/JPY']}];
 const projection=buildEliteAdminPerformanceSnapshot(operations,monthly,2);
 assert.equal(projection.count,200);assert.equal(projection.page,2);assert.equal(projection.saved.length,12);
 assert.deepEqual(projection.periods,computeTraderPerformance(operations));
 assert.deepEqual(projection.trend.week,buildPeriodDailyTrend(operations,'week'));
 assert.deepEqual(projection.trend.month,buildPeriodDailyTrend(operations,'month'));
 for(const year of ['all',...projection.charts.years]){
  const filtered=filterOperationsByYear(operations,year),months=filterMonthlyByYear(monthly,year);
  const line=buildCumulativePipsLine(filtered),chart=projection.charts.charts[String(year)];
  assert.equal(chart.lineTotal,line.length);
  assert.deepEqual(chart.lineCompact,downsampleLinePoints(line,36));
  assert.deepEqual(chart.lineExpanded,downsampleLinePoints(line,80));
  assert.deepEqual(chart.bars,buildMonthlyPipsBars(months,filtered,{limitMonths:24}));
  assert.deepEqual(chart.pie,buildTradeOutcomePie(filtered));
 }
 for(const row of projection.saved)assert.equal(row.pips,resolveOperationPips(operations.find(r=>r.id===row.id)).pips);
 const serialized=JSON.stringify(projection);
 assert.ok(!/entry_price|take_price|stop_price/.test(serialized));
 assert.ok(serialized.length < JSON.stringify(operations).length/2);
});
