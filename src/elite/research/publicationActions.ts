"use server";
import { redirect } from "next/navigation";
import { PUBLICATION_PATH, publicationSession, publicationWriteEnabled, validPeriod } from "./publicationAdmin";
import { uuid } from "./edition.mjs";

export async function publishEdition(form:FormData):Promise<void>{
 const db=await publicationSession();
 const kind=String(form.get("kind")??""),anchor=String(form.get("anchor")??"");
 const back=PUBLICATION_PATH+"?"+new URLSearchParams({kind,anchor}).toString();
 if(!db||!publicationWriteEnabled())redirect(back+"&notice=disabled");
 const expected=String(form.get("expected_count")??""),digest=String(form.get("digest")??""),ledger=String(form.get("ledger_ref")??"").trim();
 if(!validPeriod(kind,anchor)||!/^\d{1,9}$/.test(expected)||!(/^[a-f0-9]{64}$/).test(digest)||!ledger||ledger.length>200||form.get("confirm")!=="on")redirect(back+"&notice=invalid");
 const {data,error}=await db.rpc("publish_elite_research_edition",{p_kind:kind,p_anchor:anchor,p_digest:digest,p_expected_count:Number(expected),p_ledger_ref:ledger,p_confirm:true});
 if(error||!uuid(data))redirect(back+"&notice="+(error?.code==="40001"?"changed":"failed"));
 redirect(back+"&published="+encodeURIComponent(String(data)));
}
