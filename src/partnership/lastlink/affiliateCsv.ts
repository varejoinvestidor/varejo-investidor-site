/** Export from Lastlink > Afiliados > Baixar. No PII is returned in validation errors. */
const headers=["CommissionPercent","Status","CreatedAt","Email","TotalCommissionValue","SalesCount","ProductName"];
export type AffiliateImportRow={email:string;product:string;status:"Ativo"|"Pendente"|"Inativo";commission_bps:number;created_at_source:string;total_commission_cents:number;sales_count:number};
export type AffiliateSnapshotRow=Omit<AffiliateImportRow,"email">&{affiliate_ref:string};
function parseDelimited(str:string){
 const rows:string[][]=[];let row:string[]=[],field="",quoted=false;
 for(let i=0;i<str.length;i++){const c=str[i];if(c==='"'){if(quoted&&str[i+1]==='"'){field+='"';i++;}else if(quoted)quoted=false;else if(field==="")quoted=true;else throw new Error("Aspas inválidas.");}else if(!quoted&&c===";"){row.push(field);field="";}else if(!quoted&&(c==="\n"||c==="\r")){if(c==="\r"&&str[i+1]==="\n")i++;row.push(field);if(row.some(v=>v!==""))rows.push(row);row=[];field="";}else field+=c;}
 if(quoted)throw new Error("Aspas não fechadas.");row.push(field);if(row.some(v=>v!==""))rows.push(row);return rows;
}
function cents(v:string){if(!/^\d{1,10}(?:[.,]\d{1,2})?$/.test(v))throw new Error("Número inválido.");const [whole,part=""]=v.replace(",",".").split(".");const c=Number(whole)*100+Number(part.padEnd(2,"0"));if(!Number.isSafeInteger(c))throw new Error("Número inválido.");return c;}
const date=(raw:string)=>{
 // Real export uses US month/day/year despite Portuguese panel display.
 const us=/^(\d{2})\/(\d{2})\/(\d{4})(?:\s.*)?$/.exec(raw);
 const iso=us?us[3]+"-"+us[1]+"-"+us[2]:/^\d{4}-\d{2}-\d{2}(?:T.*|\s.*)?$/.test(raw)?raw.slice(0,10):"";
 if(!iso||!Number.isFinite(Date.parse(iso))||new Date(iso+"T00:00:00Z").toISOString().slice(0,10)!==iso)throw new Error("Data inválida.");return iso;
};
export function parseAffiliateCsv(input:string):AffiliateImportRow[]{
 if(input.length>500000)throw new Error("Arquivo acima do limite.");
 const [header,...data]=parseDelimited(input.replace(/^\uFEFF/,""));
 if(!header||header.length!==7||header.join(";")!==headers.join(";"))throw new Error("Cabeçalho diferente da exportação oficial de afiliados.");
 if(!data.length||data.length>3000)throw new Error("Quantidade de registros inválida.");
 const seen=new Set<string>();
 return data.map((fields,i)=>{
  try{
   if(fields.length!==7)throw new Error();
   const [percent,status,when,emailRaw,total,sales,product]=fields.map(x=>x.trim());
   const email=emailRaw.toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||email.includes("*")||!product||product.length>250||!["Ativo","Pendente","Inativo"].includes(status)||!/^\d+$/.test(sales))throw new Error();
   const commission_bps=cents(percent),total_commission_cents=cents(total),sales_count=Number(sales);
   if(commission_bps>10000||sales_count>10000000||!Number.isSafeInteger(sales_count))throw new Error();
   const created_at_source=date(when),key=email+"\0"+product;
   if(seen.has(key))throw new Error();seen.add(key);
   return {email,product,status:status as AffiliateImportRow["status"],commission_bps,created_at_source,total_commission_cents,sales_count};
  }catch{throw new Error("Registro inválido ou repetido na linha "+(i+2)+". Nenhum dado gravado.");}
 });
}
export function affiliateCsvStats(rows:(AffiliateImportRow|AffiliateSnapshotRow)[]){return {records:rows.length,distinctEmails:new Set(rows.map(x=>"email" in x?x.email:x.affiliate_ref)).size,active:rows.filter(x=>x.status==="Ativo").length,pending:rows.filter(x=>x.status==="Pendente").length,inactive:rows.filter(x=>x.status==="Inativo").length,sales:rows.reduce((n,x)=>n+x.sales_count,0)};}

/** Only one validated provider export at a time. Rows are cumulative, never period sales. */
export function rankAffiliateSnapshot(rows:AffiliateSnapshotRow[]){
 const groups=new Map<string,{sales:number;commission:number;products:{product:string;sales:number;commission:number}[]}>();
 for(const r of rows){
  const g=groups.get(r.affiliate_ref)??{sales:0,commission:0,products:[]};
  if(g.products.some(p=>p.product===r.product))throw new Error("Vínculo repetido na fotografia.");
  g.sales+=r.sales_count;g.commission+=r.total_commission_cents;
  if(!Number.isSafeInteger(g.sales)||!Number.isSafeInteger(g.commission))throw new Error("Total da fotografia inválido.");
  g.products.push({product:r.product,sales:r.sales_count,commission:r.total_commission_cents});
  groups.set(r.affiliate_ref,g);
 }
 return [...groups].sort((a,b)=>b[1].sales-a[1].sales||b[1].commission-a[1].commission).map(([ref,g])=>({ref:ref.slice(0,12),...g,products:g.products.sort((a,b)=>b.sales-a.sales)}));
}
