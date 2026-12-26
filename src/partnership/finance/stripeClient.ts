/** Server-only, read-only, segregated payment environment. Never use a full-access secret. */
type Mode="live"|"test";
type Config={key:string;account:string;mode:Mode};
function config():Config|null{
 const mode=process.env.STRIPE_FINANCE_MODE;
 const key=process.env.STRIPE_FINANCE_READ_KEY?.trim(),account=process.env.STRIPE_FINANCE_ACCOUNT_ID?.trim();
 if((mode!=="live"&&mode!=="test")||!key?.startsWith("rk_"+mode+"_")||!account||!/^acct_[a-zA-Z0-9]+$/.test(account))return null;
 return {key,account,mode};
}
export function stripeFinanceMode(){return config()?.mode??null;}
type Path="/v1/account"|"/v1/balance_transactions"|"/v1/subscriptions"|"/v1/products";
async function read(c:Config,path:Path,params:Record<string,string>={},signal?:AbortSignal){
 const url=new URL("https://api.stripe.com"+path);for(const [k,v] of Object.entries(params))url.searchParams.set(k,v);
 let response:Response;try{response=await fetch(url,{method:"GET",headers:{Authorization:"Bearer "+c.key,"Stripe-Version":"2026-12-16.endive",Accept:"application/json"},cache:"no-store",redirect:"error",signal:signal?AbortSignal.any([signal,AbortSignal.timeout(15000)]):AbortSignal.timeout(15000)});}catch{throw new Error("Stripe indisponível.");}
 if(!response.ok)throw new Error(response.status===403?"Escopo Stripe de leitura insuficiente.":"Consulta Stripe indisponível.");
 return await response.json() as unknown;
}
export async function stripeFinanceReader(signal?:AbortSignal){
 const c=config();if(!c)throw new Error("Conta Stripe de leitura ainda não configurada.");
 const account=await read(c,"/v1/account",{},signal);
 if(!account||typeof account!=="object"||!("id" in account)||account.id!==c.account)throw new Error("Conta Stripe não corresponde à esperada.");
 return {mode:c.mode,fetchProducts:(cursor?:string)=>read(c,"/v1/products",{limit:"100",...(cursor?{starting_after:cursor}:{})},signal),fetchBalance:(range:{start:number;end:number},cursor?:string)=>read(c,"/v1/balance_transactions",{"created[gte]":String(range.start),"created[lt]":String(range.end),limit:"100",...(cursor?{starting_after:cursor}:{})},signal),fetchSubscriptions:(cursor?:string)=>read(c,"/v1/subscriptions",{status:"all",limit:"100",...(cursor?{starting_after:cursor}:{})},signal)};
}
