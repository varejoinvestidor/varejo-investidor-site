import {createHmac,randomBytes} from "node:crypto";
import type {AffiliateImportRow,AffiliateSnapshotRow} from "./affiliateCsv";
/** Per-snapshot opaque references, not a persistent identity or login key. */
export function prepareAffiliateSnapshot(rows:AffiliateImportRow[]):AffiliateSnapshotRow[]{
 const salt=randomBytes(32);
 try{return rows.map(({email,...allowed})=>({...allowed,affiliate_ref:createHmac("sha256",salt).update(email).digest("hex")}));}
 finally{salt.fill(0);}
}
