"use client";
import React from "react";
import {hasActiveVideoHold,HOLD_REASONS,RELEASE_REASONS,type VideoChecklistItem} from "./videoChecklistModel";
const field="w-full rounded border border-line/20 bg-ink px-3 py-2 text-sm text-paper";
export function VideoHoldFields({edition,release}:{edition:VideoChecklistItem;release:boolean}){
 const active=hasActiveVideoHold(edition)?edition.hold:null;
 if(release&&!active)return null;
 const reasons=release?(active?.reason==="license_unverified"?{license_verified:RELEASE_REASONS.license_verified}:RELEASE_REASONS):HOLD_REASONS;
 return <>
  <input type="hidden" name="edition" value={edition.edition_key}/>
  <input type="hidden" name="version" value={edition.version}/>
  <input type="hidden" name="sha" value={edition.media_sha256??""}/>
  <input type="hidden" name="holdAction" value={release?"video_release_hold":"video_hold"}/>
  <input type="hidden" name="holdId" value={release?active?.hold_id??"":""}/>
  <p className="text-xs text-paper/70">Versão: <code className="break-all">{edition.version}</code></p>
  <label>Motivo<select name="reason" className={field} required defaultValue=""><option value="" disabled>Selecione o motivo</option>{Object.entries(reasons).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
  <label>Referência da evidência<input name="reference" className={field} required maxLength={120} pattern={"[A-Za-z0-9][A-Za-z0-9_.:\\-]{0,119}"} placeholder="ID do registro de conferência"/></label>
  <p className="text-xs text-paper/70">Informe um identificador do registro de revisão, sem dados sensíveis.</p>
  <label className="flex items-start gap-2 text-sm"><input className="mt-1" type="checkbox" name="holdAttestation" value="yes" required/>{release?"Conferi a evidência e autorizei esta versão exata.":"Confirmo a suspensão desta versão. Sei que ela não cancela envios externos nem exclui publicações anteriores."}</label>
 </>;
}
export function VideoHoldNotice({edition,releaseEnabled}:{edition:VideoChecklistItem;releaseEnabled:boolean}){
 if(!hasActiveVideoHold(edition))return null;
 return <div className="rounded-md border border-fall/30 p-3 text-sm">
  <p className="font-semibold text-fall">Suspensão ativa: {HOLD_REASONS[edition.hold.reason]}</p>
  <p className="mt-1 break-words">Referência: <code className="break-all">{edition.hold.reference}</code></p>
  <p className="mt-1 text-xs text-paper/70">Os comprovantes existentes permanecem válidos como registros históricos. A suspensão não recolhe conteúdos já enviados.</p>
  {!releaseEnabled?<p className="mt-2 font-medium">Liberação indisponível enquanto a autorização de distribuição estiver desativada.</p>:null}
 </div>;
}
