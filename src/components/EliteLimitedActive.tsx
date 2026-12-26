'use client';
import {useEffect,useState} from 'react';
import type {EliteSourceStatus} from '../elite/publicEliteSnapshot';
import type {HubOperation} from '../elite/mapToHub';
const copy={uk:{title:'Активні сигнали',none:'Наразі немає підтверджених активних сигналів.',unknown:'Немає актуальної підтвердженої інформації про активні сигнали.',last:'Останній офіційний сигнал',buy:'Купівля',sell:'Продаж'},ms:{title:'Isyarat aktif',none:'Tiada isyarat aktif yang disahkan pada masa ini.',unknown:'Maklumat isyarat aktif belum disahkan semula.',last:'Isyarat rasmi terakhir',buy:'Beli',sell:'Jual'}};
export default function EliteLimitedActive({locale,source,operations,last}:{locale:'uk'|'ms';source:EliteSourceStatus;operations?:Pick<HubOperation,'signalNumber'|'asset'|'direction'>[];last?:number}){
 const [now,setNow]=useState<number|null>(null);useEffect(()=>{const check=()=>setNow(Date.now());check();const timer=window.setInterval(check,5000);return()=>window.clearInterval(timer)},[]);
 const t=copy[locale];const current=source.state==='current'&&now!==null&&now>=Date.parse(source.confirmedAt)&&now-Date.parse(source.confirmedAt)<60000&&Array.isArray(operations);
 return <section className="mx-auto max-w-7xl px-4 py-8 md:px-8"><h2 className="font-serif text-2xl">{t.title}</h2>{current&&last!==undefined&&<p className="mt-3">{t.last}: #{last.toLocaleString(locale)}</p>}{!current?<p role="status" className="mt-3">{t.unknown}</p>:operations?.length?<ul className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3">{operations.map((op,i)=><li className="border rounded p-3" key={`${op.signalNumber}-${i}`}><strong>#{op.signalNumber??'N/D'} · {op.asset}</strong><p>{op.direction==='Compra'?t.buy:t.sell}</p></li>)}</ul>:<p className="mt-3">{t.none}</p>}</section>
}
