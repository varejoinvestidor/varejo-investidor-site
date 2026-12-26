"use client";
import { useState } from "react";
import type { PortalResult } from "./actions";
import styles from "./portal.module.css";
export function PortalForm({action,children,label}:{action:(form:FormData)=>Promise<PortalResult>;children?:React.ReactNode;label:string}){
 const [result,setResult]=useState<PortalResult|null>(null);const [pending,setPending]=useState(false);
 return <form className={styles.form} action={async (form)=>{setPending(true);setResult(null);try{setResult(await action(form));}catch{setResult({ok:false,error:"Ação não concluída. Atualize a página antes de tentar novamente."});}finally{setPending(false);}}}>
 {children}<button className={styles.button} type="submit" disabled={pending}>{pending?"Processando…":label}</button>
 {result&&<p role="status" className={result.ok?styles.notice:styles.error}>{result.ok?result.message:result.error}</p>}</form>
}
export function CopyPrompt({value}:{value:string}){
 const [status,setStatus]=useState("");return <div><button type="button" className={styles.secondary} onClick={async()=>{try{await navigator.clipboard.writeText(value);setStatus("Copiado");}catch{setStatus("Selecione o texto abaixo para copiar.");}}}>Copiar prompt</button><span role="status" className={styles.muted}> {status}</span></div>
}
