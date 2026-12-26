'use client';
import {useEffect,useRef} from 'react';
import {useRouter} from 'next/navigation';
import {mount} from '../../public/elite-research-assets/research.mjs';
import {projectEliteResearch} from '../elite/reportPreview.mjs';
import {COPY} from '../../public/elite-research-assets/copy.mjs';
export type ResearchProjection=ReturnType<typeof projectEliteResearch>;
export default function EliteResearchEmbedded({locale,report,autoRefresh=false}:{locale:string;report:ResearchProjection|null;autoRefresh?:boolean}){
 const host=useRef<HTMLDivElement>(null);const live=useRef<ReturnType<typeof mount>|null>(null);const latest=useRef(report);latest.current=report;
 const router=useRouter();
 const copy=(COPY.r as Record<string,string[]>)[locale]??COPY.r.en;
 useEffect(()=>{
  if(!host.current)return;const shadow=host.current.shadowRoot??host.current.attachShadow({mode:'open'});
  // The same reviewed UI is now scoped to the report; no extra site header, language selector or separate public route.
  const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href='/elite-research-assets/research.css';
  const surface=document.createElement('div');surface.className='vi-research-root';const actions=document.createElement('div');actions.id='actions';actions.hidden=true;const app=document.createElement('main');app.id='app';app.setAttribute('aria-live','polite');surface.append(actions,app);shadow.replaceChildren(sheet,surface);
  const theme=()=>document.documentElement.dataset.siteTheme==='dark'?'dark':'light';
  const root={documentElement:surface,getElementById:(id:string)=>shadow.getElementById(id),querySelectorAll:(q:string)=>shadow.querySelectorAll(q),get hidden(){return document.hidden;}} as unknown as Document;
  live.current=mount(root,window,{embedded:true,locale,initialSnapshot:latest.current,theme:theme(),onRefresh:()=>router.refresh()});
  const observer=new MutationObserver(()=>live.current?.update(latest.current,theme()));observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-site-theme']});
  return()=>{observer.disconnect();live.current?.();live.current=null;shadow.replaceChildren();};
 },[locale,router]);
 useEffect(()=>{if(!autoRefresh)return;const timer=window.setInterval(()=>{if(!document.hidden)router.refresh()},60000);return()=>window.clearInterval(timer);},[autoRefresh,router]);
 useEffect(()=>{live.current?.update(report,document.documentElement.dataset.siteTheme==='dark'?'dark':'light');},[report]);
 return <section id="historico-resultados" aria-label={copy[10]} className="px-4 py-8 md:px-8"><div className="mx-auto max-w-7xl" ref={host} data-elite-research-integrated><noscript>{copy[12]}</noscript></div></section>;
}
