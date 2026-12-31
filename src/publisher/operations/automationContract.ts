/** Draft contract for future official. Never sends or calls a network. The canonical SQL queue stays authoritative. */
export type ClaimRequest={schema:"VI-ops-claim-v1";destination_key:string;expected_version:number;operation_id:string};
export function parseClaim(input:unknown):ClaimRequest|null{
 if(!input||typeof input!=="object"||Array.isArray(input))return null;
 const o=input as Record<string,unknown>;
 if(Object.keys(o).sort().join(",")!=="destination_key,expected_version,operation_id,schema"||o.schema!=="VI-ops-claim-v1"||
 typeof o.destination_key!=="string"||o.destination_key.length>600||typeof o.expected_version!=="number"||!Number.isSafeInteger(o.expected_version)||o.expected_version<1||
 typeof o.operation_id!=="string"||!(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(o.operation_id)))return null;
 try{const k=JSON.parse(o.destination_key);if(!Array.isArray(k)||k.length!==5||k.slice(0,4).some(x=>typeof x!=="string"||!x)||!Number.isInteger(k[4])||k[4]<1)return null;}catch{return null;}
 return o as unknown as ClaimRequest;
}
export const futureClaimArguments=(request:ClaimRequest)=>({p_action:"reserve",p_target:request.destination_key,p_expected:request.expected_version,p_payload:{},p_operation:request.operation_id});
