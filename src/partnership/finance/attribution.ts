import { SUPPORTED_LOCALES, type SupportedLocale } from "../../i18n/locales";

/** Public, non-personal checkout source. Only an approved site locale is accepted.
 * This measures acquisition route, not the buyer's language, nationality or identity.
 */
export const financeLocales = SUPPORTED_LOCALES;
export const financeLocale = (value:unknown): SupportedLocale|null =>
  typeof value === "string" && (financeLocales as readonly string[]).includes(value) ? value as SupportedLocale : null;

export function checkoutAttribution(locale: unknown, product = "elite") {
  const lang=financeLocale(locale);
  return lang && product==="elite" ? {source:"varejoinvestidor",medium:"website",campaign:`vi_elite_${lang}`} : null;
}
export function attributedLocale(source:unknown,campaign:unknown):SupportedLocale|null {
  if(source!=="varejoinvestidor" || typeof campaign!=="string" || !campaign.startsWith("vi_elite_")) return null;
  return financeLocale(campaign.slice("vi_elite_".length));
}
/** Use only for existing approved payment links. Preserve any explicit external attribution. */
export function attributedCheckoutUrl(href:string,locale:unknown):string {
  const tag=checkoutAttribution(locale);
  if(!tag)return href;
  try {
    const url=new URL(href);
    if(url.protocol!=="https:"||!(["buy.stripe.com","lastlink.com"].includes(url.hostname))||url.username||url.password)return href;
    if(["utm_source","utm_campaign","utm_medium","client_reference_id"].some(x=>url.searchParams.has(x)))return href;
    url.searchParams.set("utm_source",tag.source);url.searchParams.set("utm_medium",tag.medium);
    url.searchParams.set("utm_campaign",tag.campaign);
    if(url.hostname==="buy.stripe.com")url.searchParams.set("client_reference_id",tag.campaign);
    return url.toString();
  }catch{return href;}
}
