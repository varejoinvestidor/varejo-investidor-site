/** Public prices in the official Elite offer, checked on 26/12/2026.
 * BRL references are dated 19/12 and subject to checkout; no future price guarantee.
 * These simulations are educational commercial calculations, not reconciled revenue.
 */
import {ELITE_PRICE_REFERENCE} from "../../data/eliteLastlinkPricingPt";
export const ELITE_PLANS=ELITE_PRICE_REFERENCE.map(p=>({label:p.periodPt,months:p.months,usdCents:p.usd*100,brlCents:p.totalBrlCents}));
export const AFFILIATE_RATE_BPS=4000;
export const money=(cents:number,currency:"USD"|"BRL")=>new Intl.NumberFormat("pt-BR",{style:"currency",currency}).format(cents/100);
export function illustrativeCommission(cents:number,transactions:number,rateBps=AFFILIATE_RATE_BPS){
 if(!Number.isSafeInteger(cents)||cents<0||!Number.isSafeInteger(transactions)||transactions<0||!Number.isSafeInteger(rateBps)||rateBps<0||rateBps>10000)throw new Error("Invalid scenario");
 return Math.round(cents*rateBps/10000)*transactions;
}
export function cohortYear(months:number,newPerMonth=10,renewals=[8,6,4]){
 if(!Number.isSafeInteger(months)||months<1||!Number.isSafeInteger(newPerMonth)||newPerMonth<0||renewals.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>(i===0?newPerMonth:renewals[i-1])))throw new Error("Invalid cohort");
 let first=0,renewed=0;
 for(let cohort=0;cohort<12;cohort++){
  first+=newPerMonth;
  renewals.forEach((n,i)=>{if(cohort+months*(i+1)<12)renewed+=n;});
 }
 return {first,renewed,total:first+renewed};
}
/** Integer retention at each permitted cycle; hypothetical only. */
export function scenarioCohorts(months:number,n:number,retentionPercent:number,cycles:number){
 if(!Number.isSafeInteger(n)||n<0||n>100000||!Number.isSafeInteger(retentionPercent)||retentionPercent<0||retentionPercent>100||!Number.isSafeInteger(cycles)||cycles<0||cycles>3)throw new Error("Invalid assumptions");
 const renewals:number[]=[];let r=n;
 for(let i=0;i<cycles;i++){r=Math.floor(r*retentionPercent/100);renewals.push(r);}
 const annual=cohortYear(months,n,renewals);
 const monthly=Array.from({length:12},(_,month)=>({initial:n,renewed:renewals.reduce((sum,qty,i)=>sum+(month>=months*(i+1)?qty:0),0)}));
 return {annual,monthly,renewals};
}
