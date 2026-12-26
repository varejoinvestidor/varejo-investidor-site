import type {EliteMonthlyReportRow,EliteOperationRow} from '../types';
import {computeTraderPerformance,buildPeriodDailyTrend} from '../traderPerformance';
import {buildAssetCounts} from './buildAssetCounts';
import {formatOperationTradeDate,selectRecentClosedPublic,sortAdminOperations} from './sortOperations';
import {resolveOperationPips} from '../resolveOperationPips';
import {tradeResultFromRow,tradeResultLabel} from './tradeResult';
import {buildCumulativePipsLine,buildMonthlyPipsBars,buildTradeOutcomePie,downsampleLinePoints,filterMonthlyByYear,filterOperationsByYear,listOperationYears} from '../chartSeries';
import {ELITE_ADMIN_OPS_INITIAL} from '../constants';

type YearCharts = {
 lineCompact: ReturnType<typeof buildCumulativePipsLine>;
 lineExpanded: ReturnType<typeof buildCumulativePipsLine>;
 lineTotal: number;
 bars: ReturnType<typeof buildMonthlyPipsBars>;
 pie: ReturnType<typeof buildTradeOutcomePie>;
};
export type AdminChartSnapshot = {years:number[];charts:Record<string,YearCharts>};
export function buildAdminChartSnapshot(operations:EliteOperationRow[],monthly:EliteMonthlyReportRow[]):AdminChartSnapshot{
 const years=listOperationYears(operations),charts:Record<string,YearCharts>={};
 // Existing filters and analytical helpers remain the source of truth;
 // downsampling is presentation only, after the full series is computed.
 for(const year of ['all',...years] as const){
  const ops=filterOperationsByYear(operations,year),reports=filterMonthlyByYear(monthly,year);
  const line=buildCumulativePipsLine(ops);
  charts[String(year)]={lineCompact:downsampleLinePoints(line,36),lineExpanded:downsampleLinePoints(line,80),lineTotal:line.length,
    bars:buildMonthlyPipsBars(reports,ops,{limitMonths:24}),pie:buildTradeOutcomePie(ops)};
 }
 return {years,charts};
}
export function readOnlyOperation(row:EliteOperationRow){
 const result=resolveOperationPips(row);
 return {id:row.id,asset:row.asset,status:row.status,direction:row.direction,signal_number:row.signal_number,report_month:row.report_month,date:formatOperationTradeDate(row),
  outcome:tradeResultLabel(tradeResultFromRow(row)),pips:result.pips,pipsLabel:result.label};
}
export type PerformanceReadOnlyRow=ReturnType<typeof readOnlyOperation>;
export function buildEliteAdminPerformanceSnapshot(operations:EliteOperationRow[],monthly:EliteMonthlyReportRow[],requestedPage:number){
 const publicOps=operations.filter(row=>row.show_public);
 const sorted=sortAdminOperations(operations);
 const pages=Math.max(1,Math.ceil(sorted.length/ELITE_ADMIN_OPS_INITIAL)),page=Math.min(pages,Math.max(1,requestedPage)),from=(page-1)*ELITE_ADMIN_OPS_INITIAL;
 return {
  count:operations.length,page,pages,from,
  allActiveCount:operations.filter(row=>row.status==='active').length,
  activeCount:publicOps.filter(row=>row.status==='active').length,
  lotAsset:publicOps[0]?.asset??'EUR/USD',lotPips:publicOps.find(row=>row.status==='closed')?.result_pips??100,
  periods:computeTraderPerformance(operations),
  trend:{week:buildPeriodDailyTrend(operations,'week'),month:buildPeriodDailyTrend(operations,'month')},
  assetSlices:buildAssetCounts(operations,true),
  charts:buildAdminChartSnapshot(operations,monthly),
  saved:sorted.slice(from,from+ELITE_ADMIN_OPS_INITIAL).map(readOnlyOperation),
  recentClosed:selectRecentClosedPublic(publicOps,12).map(readOnlyOperation),
 };
}
export type AdminPerformanceSnapshot=ReturnType<typeof buildEliteAdminPerformanceSnapshot>;
