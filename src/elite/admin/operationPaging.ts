import type {EliteOperationRow} from '../types';
import {ELITE_ADMIN_OPS_INITIAL} from '../constants';
import {sortAdminOperations} from './sortOperations';
import {parseReportMonth} from '../reportMonth';

export type OperationIndex = Pick<EliteOperationRow,'id'|'asset'|'status'|'signal_number'|'traded_on'|'report_month'>;
export type OperationPage = {search:string;page:number;pages:number;filteredTotal:number;totalOperations:number;from:number};
export function parseOperationSearch(raw:unknown){
 return typeof raw==='string'?raw.trim().slice(0,100):'';
}
export function parseOperationPage(raw:unknown){
 const n=typeof raw==='string'&&/^\d+$/.test(raw)?Number(raw):1;
 return Number.isSafeInteger(n)&&n>0?n:1;
}
export function operationPageHref(page:number,search:string,basePath="/admin/relatorio-elite"){
 const params=new URLSearchParams();
 if(search)params.set('q',search);
 if(page>1)params.set('page',String(page));
 return basePath+(params.size?'?'+params.toString():'')+'#sinais-salvos';
}
export function matchOperation(row:OperationIndex,raw:string){
 const q=raw.trim().toLowerCase();
 if(!q)return true;
 // Reserved selectors are exact and never fall through to substring/asset search.
 if(q.startsWith("#"))return /^#\d+$/.test(q)&&row.signal_number!=null&&String(row.signal_number)===q.slice(1);
 if(q.startsWith("id:"))return /^id:[0-9a-f-]{36}$/.test(q)&&row.id.toLowerCase()===q.slice(3);
 if(q==="sem-numero"||q.startsWith("sem-numero:")){
  if(typeof row.signal_number==="number"&&Number.isSafeInteger(row.signal_number)&&row.signal_number>0)return false;
  if(q==="sem-numero")return true;
  const month=parseReportMonth(q.slice("sem-numero:".length));
  const actual=parseReportMonth(row.report_month);
  return !!month&&actual?.year===month.year&&actual.month_index===month.month_index;
 }
 const month=parseReportMonth(q);
 if(month && Number.isInteger(month.month_index)){
  const actual=parseReportMonth(row.report_month);
  return actual?.year===month.year&&actual.month_index===month.month_index;
 }
 const num=row.signal_number!=null?String(row.signal_number):'';
 const asset=row.asset.toLowerCase();
 return (num!==''&&(num.includes(q)||num===q.replace(/\./g,'')))||asset.includes(q)||q.split('/').every(p=>asset.includes(p));
}
export function selectOperationPage(index:OperationIndex[],search:string,page:number){
 const all=sortAdminOperations(index.filter(row=>matchOperation(row,search)));
 const filteredTotal=all.length,pages=Math.max(1,Math.ceil(filteredTotal/ELITE_ADMIN_OPS_INITIAL));
 const current=Math.max(1,Math.min(page,pages)),from=(current-1)*ELITE_ADMIN_OPS_INITIAL;
 const selected=all.slice(from,from+ELITE_ADMIN_OPS_INITIAL);
 return {selected,page:{search,page:current,pages,filteredTotal,totalOperations:index.length,from} satisfies OperationPage};
}
