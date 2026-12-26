/** Only the explicit Portuguese public Partners page may publish the approved group URL. */
export function publicPtGroupUrl(locale:string,config:unknown):string|null{
 if(locale!=="pt"||!config||typeof config!=="object")return null;
 const groups=(config as {groups?:unknown}).groups;
 if(!groups||typeof groups!=="object"||!Object.prototype.hasOwnProperty.call(groups,"pt"))return null;
 const raw=(groups as {pt?:unknown}).pt;
 if(typeof raw!=="string")return null;
 try{
  const url=new URL(raw);
  if(url.protocol!=="https:"||url.hostname!=="chat.whatsapp.com"||url.username||url.password||url.port||url.search||url.hash||!/^\/[A-Za-z0-9_-]{8,100}$/.test(url.pathname))return null;
  return url.href;
 }catch{return null}
}
