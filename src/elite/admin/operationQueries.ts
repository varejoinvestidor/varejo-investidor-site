import type { SupabaseClient } from '@supabase/supabase-js';
import {getPublisherSession} from '../../publisher/supabase/server';
import type { EliteMonthlyReportRow, EliteOperationRow } from '../types';
import {selectOperationPage,type OperationIndex,type OperationPage} from './operationPaging';
import {parseReportMonth} from '../reportMonth';
import {getHistoryCoverage,type CoverageOperation,type HistoryCoverage} from './historyCoverage';
import {historicalCandidateIds,matchHistoricalReview,type HistoricalReview,type ReviewOperation} from './historicalReview';

const INDEX_PAGE_SIZE=1000;
const PARALLEL_READS=4;
const indexColumns='id,asset,status,signal_number,traded_on,report_month,show_public';
const rowColumns='id,asset,direction,status,signal_tier,result_pips,result_label,report_month,traded_on,updated_label,sort_order,show_public,signal_number,entry_price,take_price,stop_price,close_outcome,created_at,updated_at';
function emptyPage(search:string):OperationPage{return {search,page:1,pages:1,filteredTotal:0,totalOperations:0,from:0};}
const monthlyColumns='id,year,month_index,month_label,signals,pips,result_label,status_label,assets';
type Table="elite_operations"|"elite_monthly_reports";
async function readCompleteStaffRows<T extends {id:string}>(client:SupabaseClient,table:Table,columns:string):Promise<T[]>{
 const ordered=(count=false)=>{
  const q=client.from(table).select(columns,count?{count:'exact'}:undefined);
  return table==='elite_operations'
    // Preserve previous tie order; id final guarantees deterministic pagination.
    ?q.order('sort_order',{ascending:true}).order('updated_at',{ascending:false}).order('id',{ascending:true})
    :q.order('year').order('month_index').order('id');
 };
 const first=await ordered(true).range(0,INDEX_PAGE_SIZE-1);
 if(first.error||first.count===null||!Array.isArray(first.data)||first.data.length!==Math.min(first.count,INDEX_PAGE_SIZE))throw new Error(first.error?.message??'Total da consulta indisponível.');
 const expected=first.count,rows=first.data as unknown as T[];
 for(let from=INDEX_PAGE_SIZE;from<expected;from+=INDEX_PAGE_SIZE*PARALLEL_READS){
  const offsets=Array.from({length:Math.min(PARALLEL_READS,Math.ceil((expected-from)/INDEX_PAGE_SIZE))},(_,i)=>from+i*INDEX_PAGE_SIZE);
  const result=await Promise.all(offsets.map(offset=>ordered().range(offset,offset+INDEX_PAGE_SIZE-1)));
  for(let i=0;i<result.length;i++){
   const r=result[i],want=Math.min(INDEX_PAGE_SIZE,expected-offsets[i]);
   if(r.error||!Array.isArray(r.data)||r.data.length!==want)throw new Error(r.error?.message??'Os registros mudaram durante a consulta. Recarregue.');
   rows.push(...r.data as unknown as T[]);
  }
 }
 if(rows.length!==expected||new Set(rows.map(r=>r.id)).size!==expected)throw new Error('Consulta incompleta; recarregue.');
 return rows;
}
async function readHistoricalReview(client:SupabaseClient,index:(OperationIndex & CoverageOperation)[]):Promise<HistoricalReview>{
 try{
  const ids=historicalCandidateIds(index);
  const rows: ReviewOperation[]=[];
  for(let i=0;i<ids.length;i+=150){
   const subset=ids.slice(i,i+150);
   const result=await client.from('elite_operations').select('id,asset,traded_on,report_month,direction,result_pips,signal_number,status,show_public,close_outcome').in('id',subset);
   if(result.error||!Array.isArray(result.data)||result.data.length!==subset.length||new Set(result.data.map(r=>r.id)).size!==subset.length||result.data.some(r=>!subset.includes(r.id)))throw new Error('Consulta de revisão incompleta.');
   const indexMap=new Map(index.map(r=>[r.id,r]));
   if(result.data.some(r=>{const previous=indexMap.get(r.id);return !previous||previous.asset!==r.asset||previous.traded_on!==r.traded_on||previous.report_month!==r.report_month||previous.status!==r.status||previous.signal_number!==r.signal_number||previous.show_public!==r.show_public;}))throw new Error('Registros modificados durante a consulta.');
   rows.push(...result.data as ReviewOperation[]);
  }
  return {cases:matchHistoricalReview(rows),error:false};
 }catch{return {cases:[],error:true};}
}
export async function fetchStaffEliteEditPage(search:string,page:number,month?:{year:number;monthIndex:number}){
 const {supabase}=await getPublisherSession();
 if(!supabase)return {operations:[] as EliteOperationRow[],monthly:[] as EliteMonthlyReportRow[],page:emptyPage(search),coverage:null,error:'Supabase não configurado.'};
 const monthlyPromise=readCompleteStaffRows<EliteMonthlyReportRow>(supabase,'elite_monthly_reports',monthlyColumns);
 let monthly:EliteMonthlyReportRow[]=[];
 try{
  const [index,monthlyResult]=await Promise.all([readCompleteStaffRows<OperationIndex & CoverageOperation>(supabase,'elite_operations',indexColumns),monthlyPromise]);
  const coverage:HistoryCoverage={...getHistoryCoverage(index,monthlyResult),archiveReview:await readHistoricalReview(supabase,index)};
  monthly=monthlyResult.filter(r=>!month||(r.year===month.year&&r.month_index===month.monthIndex));
  const scopedIndex=month?index.filter(r=>{const date=parseReportMonth(r.report_month);return date?.year===month.year&&date.month_index===month.monthIndex;}):index;
  const selection=selectOperationPage(scopedIndex,search,page);
  if(!selection.selected.length)return {operations:[] as EliteOperationRow[],monthly,page:selection.page,coverage,error:null};
  // Exact search/sorting remains server-side, fetching price and result
  // fields only for IDs on the selected page, under staff-session RLS.
  const result=await supabase.from('elite_operations').select(rowColumns).in('id',selection.selected.map(r=>r.id));
  if(result.error||!Array.isArray(result.data))throw new Error(result.error?.message??'Sinais da página indisponíveis.');
  const map=new Map((result.data as EliteOperationRow[]).map(r=>[r.id,r]));
  const operations=selection.selected.map(r=>map.get(r.id));
  if(operations.some((r,i)=>!r||r.asset!==selection.selected[i].asset||r.status!==selection.selected[i].status||r.signal_number!==selection.selected[i].signal_number||r.traded_on!==selection.selected[i].traded_on||r.report_month!==selection.selected[i].report_month))throw new Error('Os sinais mudaram durante a consulta. Recarregue.');
  return {operations:operations as EliteOperationRow[],monthly,page:selection.page,coverage,error:null};
 }catch(error){
  const raw=error instanceof Error?error.message:'Não foi possível consultar os sinais.';
  return {operations:[] as EliteOperationRow[],monthly,page:emptyPage(search),coverage:null,error:raw};
 }
}


// Performance analytics genuinely need the complete basis. Query it in
// bounded batches with explicit completeness checks; only the computed
// aggregate snapshot and read-only selected rows are sent to the client.
export async function fetchStaffElitePerformanceData(){
 const {supabase}=await getPublisherSession();
 if(!supabase)return {operations:[] as EliteOperationRow[],monthly:[] as EliteMonthlyReportRow[],error:'Supabase não configurado.'};
 const [operations,monthly]=await Promise.allSettled([
  readCompleteStaffRows<EliteOperationRow>(supabase,'elite_operations',rowColumns),
  readCompleteStaffRows<EliteMonthlyReportRow>(supabase,'elite_monthly_reports',monthlyColumns),
 ]);
 const failure=operations.status==='rejected'?operations.reason:monthly.status==='rejected'?monthly.reason:null;
 return {operations:operations.status==='fulfilled'?operations.value:[],monthly:monthly.status==='fulfilled'?monthly.value:[],error:failure?failure instanceof Error?failure.message:'Consulta incompleta; recarregue.':null};
}
