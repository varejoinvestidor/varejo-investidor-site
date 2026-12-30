import { localizedPath } from "../../i18n/routing";
import { getPublisherArticlePath } from "../public/paths";
import { isSupportedLocale } from "../../i18n/locales";
import { whatsappChannels } from "../../data/whatsappChannels";
import { estimateReadingTimeMinutes } from "../public/tiptapPlainText";

export const MAX_BULK_BYTES = 450_000;
const MAX_ITEMS = 5;
const noDash = /[\u2013\u2014]/u;
type Obj = Record<string, unknown>;
const obj = (x: unknown): Obj => x && typeof x === "object" && !Array.isArray(x) ? x as Obj : {};
function text(x: unknown, max: number) {
  if (typeof x !== "string" || !x.trim() || x.length > max || noDash.test(x)) throw new Error("Texto obrigatório, tamanho ou travessão inválido.");
  return x.trim();
}
function https(x: unknown): string {
  const string = text(x, 1000);
  const u = new URL(string);
  if (u.protocol !== "https:" || u.username || u.password || u.port || u.hash || /[\\\p{Cc}]/u.test(string)) throw new Error("Link inválido.");
  return u.href;
}
function destination(locale: string) {
  if (locale === "uk" || locale === "ms") return `https://www.varejoinvestidor.com/${locale}/educacao`;
  return whatsappChannels[locale as keyof typeof whatsappChannels]?.lobo;
}
type TNode = {type:string; attrs?:Obj; content?:TNode[]; text?:string; marks?:({type:"link";attrs:{href:string}}|{type:"bold"})[]};
const children: Record<string,string[]> = {
  doc:["paragraph","heading","table","orderedList","publisherInlineBanner"],
  orderedList:["listItem"],listItem:["paragraph"],
  paragraph:["text"],
  heading:["text"],
  table:["tableRow"],
  tableRow:["tableHeader","tableCell"],
  tableHeader:["paragraph"],
  tableCell:["paragraph"],
};
function checkDoc(input:unknown, cta:string, approvedLinks:Set<string>, allowedBanner?:{image:string;alt:string}) {
  let count = 0; let tableCount = 0; let ctaCount = 0; let bannerCount=0;
  function read(raw:unknown, level:number, last:boolean):TNode {
    const n=obj(raw);
    if (++count>3000 || level>8 || typeof n.type!=="string") throw new Error("Estrutura excede os limites.");
    const type=n.type;
    if(type==="text"){
      if (typeof n.text!=="string" || !n.text || n.text.length>20000 || noDash.test(n.text)) throw new Error("Trecho de texto inválido.");
      const result:TNode={type,text:n.text};
      if (n.marks!==undefined) {
        if(!Array.isArray(n.marks)||n.marks.length<1||n.marks.length>2||new Set(n.marks.map(m=>obj(m).type)).size!==n.marks.length)throw new Error("Marca não suportada.");
        result.marks=n.marks.map(m=>{
          if(obj(m).type==="bold")return {type:"bold" as const};
          if(obj(m).type!=="link")throw new Error("Marca não suportada.");
          const href=https(obj(obj(m).attrs).href);
          if(href===cta){if(!last)throw new Error("CTA deve aparecer no último parágrafo.");ctaCount++;}
          else if(!approvedLinks.has(href))throw new Error("Fonte não consta no original PT.");
          return {type:"link" as const,attrs:{href}};
        });
      }
      return result;
    }
    if(type==="publisherInlineBanner"){
      const b=obj(obj(n.attrs).data);
      if(!allowedBanner||https(b.href)!==cta||b.image!==allowedBanner.image||b.alt!==allowedBanner.alt||++bannerCount!==1)throw new Error("Banner incorporado não corresponde à imagem e ao destino aprovados.");
      return {type,attrs:{data:{image:allowedBanner.image,alt:allowedBanner.alt,href:cta}}};
    }
    if(!Object.hasOwn(children,type)||!Array.isArray(n.content)||!n.content.length||!n.content.every(child=>children[type].includes(String(obj(child).type)))) throw new Error("Nó editorial não suportado.");
    const kids = n.content;
    const result:TNode={type,content:kids.map((child,i)=>read(child,level+1,type==="doc"?i===kids.length-1:last))};
    if(type==="heading"){
      const level=obj(n.attrs).level;
      if(level!==2&&level!==3)throw new Error("Use títulos H2 ou H3 no corpo.");
      result.attrs={level};
    }
    if(type==="table"){
      tableCount++;
      if(n.content.length<3||n.content.length>12)throw new Error("Tabela fora do limite.");
      const widths=result.content!.map(row=>row.content!.length);
      if(widths[0]<2||widths[0]>8||new Set(widths).size!==1)throw new Error("Tabela não é retangular.");
    }
    if(type==="tableCell"||type==="tableHeader"){
      const a=obj(n.attrs);
      if((a.colspan??1)!==1||(a.rowspan??1)!==1)throw new Error("Tabela com célula mesclada não suportada.");
      result.attrs={colspan:1,rowspan:1,colwidth:null};
    }
    return result;
  }
  const doc=read(input,0,false);
  if(doc.type!=="doc"||tableCount!==3||bannerCount!==(allowedBanner?1:0)||ctaCount!==1||doc.content!.at(-1)?.type!=="paragraph")throw new Error("Exige 3 tabelas e exatamente um CTA no último parágrafo.");
  return doc;
}
export type BulkSource={
  id:string;language:string;status:string;updated_at:string;cover_image:string|null;
  content:Obj;sources:{url:string}[];
};
const site = "https://www.varejoinvestidor.com";
function sourceLinks(source:BulkSource) {
  const links=new Set<string>();
  function visit(n:unknown, depth=0){
    if(depth>8)return;
    const v=obj(n);
    if(Array.isArray(v.marks))for(const mark of v.marks){if(obj(mark).type==="link")try{links.add(https(obj(obj(mark).attrs).href));}catch{}}
    if(Array.isArray(v.content))for(const c of v.content)visit(c,depth+1);
  }
  visit(source.content);
  return links;
}
export function sourceRelatedArticleSlugs(source:BulkSource):string[] {
  const slugs:string[]=[];
  for(const href of sourceLinks(source)){
    const u=new URL(href);
    const match=u.pathname.match(/^\/artigos\/([a-z0-9]+(?:-[a-z0-9]+)*)$/);
    if(u.origin===site&&!u.search&&match)slugs.push(match[1]);
  }
  return [...new Set(slugs)].slice(0,10);
}
export type VerifiedRelatedArticle={sourceSlug:string;locale:string;slug:string};
export function validateBulkDrafts(raw:string, source:BulkSource, verifiedRelated:VerifiedRelatedArticle[]=[]){
  if (typeof raw!=="string"||new TextEncoder().encode(raw).byteLength>MAX_BULK_BYTES)throw new Error("Arquivo acima de 450 KB.");
  if(source.language!=="pt"||source.status!=="published"||!source.cover_image) throw new Error("Abra o original PT já publicado e com capa.");
  const cover=https(source.cover_image);
  const pack=obj(JSON.parse(raw));
  if(pack.version!==1||!Array.isArray(pack.items)||pack.items.length<1||pack.items.length>MAX_ITEMS)throw new Error("Envie de 1 a 5 traduções na versão 1 do arquivo.");
  const links=sourceLinks(source);
  const educationSource=links.has(site+"/educacao");
  const relatedSource=new Set(sourceRelatedArticleSlugs(source));
  const editorialHosts=new Set(["whatsapp.com","www.whatsapp.com","www.varejoinvestidor.com","varejoinvestidor.com"]);
  for(const href of links)if(editorialHosts.has(new URL(href).hostname))links.delete(href);
  for(const s of source.sources)try{const h=https(s.url);if(!editorialHosts.has(new URL(h).hostname))links.add(h);}catch{}
  const seen=new Set<string>();
  return pack.items.map((value:unknown)=>{
    const item=obj(value), locale=item.locale;
    if(typeof locale!=="string"||!isSupportedLocale(locale)||locale==="pt"||seen.has(locale))throw new Error("Idioma inválido ou repetido.");
    seen.add(locale);
    const title=text(item.title,190),subtitle=text(item.subtitle,330),excerpt=text(item.excerpt,620);
    const slug=text(item.slug,140);
    if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw new Error("Slug inválido.");
    const b=obj(item.banner);
    const toHarpia=["en","es","uk","ms"].includes(locale) && b.href===`https://www.varejoinvestidor.com/${locale}/nivel-harpia`;
    const educationHref=site+localizedPath("/educacao",locale);
    const expected=educationSource&&b.href===educationHref?educationHref:toHarpia?String(b.href):destination(locale);
    if(!expected)throw new Error("Destino editorial não configurado para este idioma.");
    const href=https(expected);
    if(https(b.href)!==href||!["after_second_thematic_section","inline"].includes(String(b.placement)))throw new Error("Banner não corresponde ao destino oficial.");
    const image=href.includes("www.varejoinvestidor.com/")?"/banners/artes/educacao-harpia-v2.webp":"/banners/artes/lobo-harpia-v2.webp";
    const embedded=b.placement==="inline";
    const banner=embedded
      ? {title:text(b.alt,150),subtitle:"",cta:text(b.alt,150),href,placement:"inline" as const}
      : {title:text(b.title,150),subtitle:text(b.subtitle,320),cta:text(b.cta,140),href,placement:"after_second_thematic_section" as const};
    if(embedded&&b.art!==image)throw new Error("Arte de banner não aprovada.");
    const approved=new Set(links);
    for(const related of verifiedRelated){
      if(!relatedSource.has(related.sourceSlug)||!isSupportedLocale(related.locale)||![locale,"pt"].includes(related.locale)||!related.slug)continue;
      if(related.locale==="pt"&&related.slug!==related.sourceSlug)continue;
      approved.add(site+getPublisherArticlePath(related.locale,related.slug));
    }
    const content=checkDoc(item.content,href,approved,embedded?{image,alt:banner.title}:undefined);
    const minutes=estimateReadingTimeMinutes({type:"doc",content:content.content!.slice(0,-1)},locale);
    if(minutes<9)throw new Error(`${locale}: menos de 9 minutos no corpo.`);
    if(content.content!.filter(n=>n.type==="heading"&&n.attrs?.level===2).length<3)throw new Error("São necessárias pelo menos três seções temáticas H2.");
    return {locale,title,subtitle,excerpt,slug,banner,content,minutes,cover};
  });
}
export type ValidatedBulkItem = ReturnType<typeof validateBulkDrafts>[number];

export function prepareBulkContent(item:ValidatedBulkItem):Obj {
  const blocks=[...item.content.content!];
  if(item.banner.placement==="inline")return {type:"doc",content:blocks};
  const sections=blocks.flatMap((node,i)=>node.type==="heading"&&node.attrs?.level===2?[i]:[]);
  if(sections.length<3)throw new Error("São necessárias pelo menos três seções temáticas H2.");
  const education=new URL(item.banner.href).origin===site;
  blocks.splice(sections[2],0,{
    type:"publisherInlineBanner",
    attrs:{data:{image:education?"/banners/artes/educacao-harpia-v2.webp":"/banners/artes/lobo-harpia-v2.webp",
      alt:item.banner.title,href:item.banner.href}},
  },{
    type:"paragraph",
    content:[{type:"text",text:item.banner.subtitle+" "},{type:"text",text:item.banner.cta,marks:[{type:"link",attrs:{href:item.banner.href}}]}],
  });
  return {type:"doc",content:blocks};
}
