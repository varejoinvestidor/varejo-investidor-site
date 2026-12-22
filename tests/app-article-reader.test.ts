import assert from "node:assert/strict";
import { test } from "node:test";
import type { InsightPost } from "../src/data/insights/types";
import { archiveReader, blocksFromPublisher, publishedAt, publisherReader, readerLink, type ArticleReader } from "../src/publisher/public/readerPayload";
import { articleReaderOptions, createArticleReaderGet, VAREJO_APP_READER_ORIGIN } from "../src/publisher/public/readerRoute";
import type { PublicArticleDetail } from "../src/publisher/public/types";

const site = "https://www.varejoinvestidor.com";
const store = "https://project.supabase.co";
const url = site + "/artigos/teste";
const p = (value: string) => ({ type: "paragraph", content: [{ type: "text", text: value }] });
const row = {
  id: "id-interno", category_id: "categoria-interna", language: "pt", title: "Leitura", slug: "teste",
  subtitle: "", excerpt: "Resumo", category_name: "Mercado", author_name: "Autor",
  cover_image: "/images/oficial.png", published_at: "2025-01-01", updated_at: "2025-01-02",
  readingMinutes: 3, videos: { horizontal: "abcdefghijk", vertical: null, primary: "horizontal" },
  references_text: "não incluído", sources: [{ label: "não incluído", url: site }], banners: [],
  content: { type: "doc", publisher_banners: ["configuração legada"], content: [{type:"privateWidget",content:[p("não incluído")]},p("Leitura inteira.")] },
} as unknown as PublicArticleDetail;

test("reader payload includes only explicitly selected public article fields", () => {
  const article = publisherReader(row, url, site, store)!;
  assert.equal(article.coverImage, site+"/images/oficial.png");
  assert.equal(article.author,"Autor");
  assert.deepEqual(article.video,{provider:"youtube",id:"abcdefghijk"});
  assert.deepEqual(article.blocks,[{type:"paragraph",runs:[{text:"Leitura inteira."}]}]);
  assert.doesNotMatch(JSON.stringify(article),/interno|não incluído|configuração legada|publisher_banners/);
  assert.equal(publisherReader({...row,published_at:"2099-12-31"},url,site),null);
  assert.equal(publisherReader({...row,published_at:null as unknown as string},url,site),null);
  assert.equal(publishedAt("data errada"),false);
});

test("rejects unsanitized and tokenized media, raw HTML, and unapproved embeds", () => {
  const blocks=blocksFromPublisher({type:"doc",content:[
    {type:"image",attrs:{src:store+"/storage/v1/object/sign/upload.png?token=secret"}},
    {type:"image",attrs:{src:"https://track.example/a.png"}},
    {type:"image",attrs:{src:store+"/storage/v1/object/public/uploads/img.png",alt:"Arte"}},
    {type:"iframe",attrs:{src:"https://example.com"}},
    {type:"youtube",attrs:{src:"https://example.com/abcdefghijk"}},
    {type:"youtube",attrs:{src:"https://www.youtube-nocookie.com/embed/abcdefghijk"}},
    {type:"publisherChart3d",attrs:{data:{title:"Saldo",unit:"R$ mil",points:[{label:"Hoje",value:300},{label:"Dia 60",value:-20}]}}},
  ]},site,store);
  assert.deepEqual(blocks.map(x=>x.type),["image","video","chart"]);
  assert.equal(readerLink("javascript:alert(1)",site),undefined);
  assert.equal(readerLink("https://example.com?token=secret",site),undefined);
  assert.equal(readerLink("//example.com",site),undefined);
  assert.equal(readerLink("/artigos",site),site+"/artigos");
});

test("keeps captions, list values and table rows readable", () => {
  const tableRow=(type:string,text:string)=>({type:"tableRow",content:[{type,content:[p(text)]}]});
  const blocks=blocksFromPublisher({type:"doc",content:[
    {type:"blockquote",content:[p("Citação")]},
    {type:"bulletList",content:[{type:"listItem",content:[p("Item")]}]},
    {type:"table",content:[tableRow("tableHeader","Mês"),tableRow("tableCell","Janeiro")]},
    {type:"image",attrs:{src:"/images/legenda.png",title:"Uma legenda",alt:"Arte"}},
  ]},site,store);
  assert.deepEqual(blocks,[
    {type:"quote",runs:[{text:"Citação"}]},
    {type:"list",ordered:false,items:[[{text:"Item"}]]},
    {type:"table",headers:["Mês"],rows:[["Janeiro"]]},
    {type:"image",src:site+"/images/legenda.png",alt:"Arte",caption:"Uma legenda"},
  ]);
});

test("never includes fallback content marked draft, future or another language", () => {
  const post={slug:"teste",locale:"pt",status:"published",date:"2020-02-01",title:"Publicado",subtitle:"",description:"",author:"Autor",image:"/images/oficial.png",readingTime:"3 min",content:["Leitura"],blocks:[]} as unknown as InsightPost;
  for(const status of ["draft","review","scheduled","archived"] as const){
    assert.equal(archiveReader({...post,status},"pt",url,"Mercado",site),null);
  }
  assert.equal(archiveReader({...post,date:"2099-01-01"},"pt",url,"Mercado",site),null);
  assert.equal(archiveReader(post,"es",url,"Mercado",site),null);
  assert.ok(archiveReader(post,"pt",url,"Mercado",site));
});

test("CORS is exact, credential-free and rejects before querying", async () => {
  let calls=0;
  const article=publisherReader(row,url,site)!;
  const get=createArticleReaderGet(async (_lang, slug)=>{calls++;return slug==="teste" ? article : null;});
  const req=(slug:string,origin?:string,lang="pt")=>new Request(site+`/api/public/artigos/detalhe?idioma=${lang}&slug=${encodeURIComponent(slug)}`, {headers:origin?{origin}:undefined});
  for(const origin of ["https://evil.example","http://127.0.0.1:4173",VAREJO_APP_READER_ORIGIN+".evil.example"]){
    const response=await get(req("teste",origin));
    assert.equal(response.status,403);
    assert.equal(response.headers.get("Access-Control-Allow-Origin"),null);
  }
  assert.equal(calls,0);
  assert.equal((await get(req("../admin"))).status,400);
  assert.equal((await get(req("teste",undefined,"unsupported"))).status,400);
  assert.equal((await get(req("rascunho"))).status,404);
  assert.equal((await get(req("desconhecido"))).status,404);
  assert.equal((await get(req("अर्थव्यवस्था",undefined,"hi"))).status,404);
  const valid=await get(req("teste",VAREJO_APP_READER_ORIGIN));
  assert.equal(valid.status,200);
  assert.equal(valid.headers.get("Access-Control-Allow-Origin"),VAREJO_APP_READER_ORIGIN);
  assert.equal(valid.headers.get("Access-Control-Allow-Credentials"),null);
  assert.equal(valid.headers.get("Vary"),"Origin");
  assert.equal((await valid.json()).article.blocks.length,1);
  assert.equal((await get(req("teste","https://www.varejoinvestidor.com"))).status,200);
  assert.equal((await get(req("teste"))).headers.get("Access-Control-Allow-Origin"),null);
  const outage=createArticleReaderGet(async()=>{throw new Error("private");});
  const blocked=await outage(req("teste"));
  assert.equal(blocked.status,503);
  assert.equal(blocked.headers.get("Cache-Control"),"no-store");
  assert.doesNotMatch(await blocked.text(),/private/);
});

test("preflight accepts only GET and overlong articles are not cached", async () => {
  const url=site+"/api/public/artigos/detalhe?idioma=pt&slug=teste";
  const req=(method:string)=>new Request(url,{method:"OPTIONS",headers:{origin:VAREJO_APP_READER_ORIGIN,"access-control-request-method":method}});
  assert.equal(articleReaderOptions(req("GET")).status,204);
  assert.equal(articleReaderOptions(req("POST")).status,405);
  const get=createArticleReaderGet(async()=>({...publisherReader(row,url,site)!,blocks:[{type:"paragraph",runs:[{text:"a".repeat(512_001)}]}]} as ArticleReader));
  const tooBig=await get(new Request(url));
  assert.equal(tooBig.status,422);
  assert.equal(tooBig.headers.get("Cache-Control"),"no-store");
});

test("archive reader preserves localized minutes instead of expecting a leading ASCII digit", () => {
  const cases = [
    ["pt","13 min de leitura",13],["en","10 min read",10],
    ["ar","مدة القراءة: ٩ دقائق",9],["he","זמן קריאה: 8 דקות",8],
    ["th","เวลาอ่าน ๑๒ นาที",12],["fa","زمان مطالعه: ۱۱ دقیقه",11],
    ["bn","পড়তে ১২ মিনিট",12],["hi","पढ़ने का समय: १२ मिनट",12],
    ["en","Reading time: 𝟙𝟚 minutes",12],["en","Reading time: −3 minutes",0],
    ["en","Reading time: 300 minutes",240],["en","Reading time unavailable",0],
    ["en","Reading time: 7–9 minutes",0],
  ] as const;
  for (const [locale,readingTime,minutes] of cases) {
    const p={slug:"teste",locale,status:"published",date:"2020-02-01",title:"Publicado",subtitle:"",description:"",author:"Autor",image:"/images/oficial.png",readingTime,content:["Leitura"],blocks:[]} as unknown as InsightPost;
    assert.equal(archiveReader(p,locale,url,"Mercado",site)?.readingMinutes,minutes,readingTime);
  }
});
