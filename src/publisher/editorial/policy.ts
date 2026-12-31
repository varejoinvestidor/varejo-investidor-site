export const EDITORIAL_PATH = "/admin/editorial";
export const EDITORIAL_ACCESS_PATH = "/admin/editorial-acessos";
export const EDITORIAL_NETWORKS = ["whatsapp","facebook","instagram","threads","youtube","x","binance","tiktok","linkedin","okx"] as const;
export const EDITORIAL_LOCALES = ["pt","en","es","fr","hi","ar","fa","tr","ja","de","it","ru","id","pl","tl","ko","vi","th","bn","zh","ur","he","uk","ms"] as const;
export const canEnterEditorial = (identity: {user: boolean; profile: boolean; approved: boolean; enabled: boolean}) =>
  identity.user && !identity.profile && identity.approved && identity.enabled;
export const canManageEditorial = (role: string|null|undefined, view: string|null|undefined) => role==="admin" && view==="equipe";
export function parseEditorialScopes(raw:string): unknown[] {
  const value: unknown=JSON.parse(raw);
  if(!Array.isArray(value)||value.length>100)throw new Error("Escopos inválidos.");
  const seen=new Set<string>();
  for(const x of value){
    if(!x||typeof x!=="object"||Object.keys(x).sort().join(",")!=="account_key,locale,network,operation")throw new Error("Escopo inválido.");
    if(!EDITORIAL_LOCALES.includes(x.locale)||typeof x.account_key!=="string"||! /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/.test(x.account_key))throw new Error("Conta ou idioma inválido.");
    if(x.network==="site" ? x.account_key!=="publisher"||x.operation!=="article_draft" : !EDITORIAL_NETWORKS.includes(x.network)||x.operation!=="receipt")throw new Error("Operação não autorizada.");
    if(x.network==="whatsapp"&&x.account_key.toLowerCase()==="whatsapp-harpia-pt")throw new Error("Conta privada não autorizada.");
    const k=[x.network,x.account_key,x.locale,x.operation].join(":");if(seen.has(k))throw new Error("Escopo repetido.");seen.add(k);
  }
  return value;
}
