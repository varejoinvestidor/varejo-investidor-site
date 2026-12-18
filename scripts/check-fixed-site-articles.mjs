// Read-only smoke against an explicitly supplied preview or local origin.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const origin = new URL(process.argv[2] || "http://127.0.0.1:3683");
assert.ok(["http:", "https:"].includes(origin.protocol) && !origin.username && !origin.password);
const slugs = ["dolar-juros-e-mercado-global", "forex-ouro-e-petroleo", "ciclos-economicos-varejo", "bitcoin-liquidez-e-risco", "etfs-acoes-globais-patrimonio"];
const expected = {
  uk: ["0029VbBtwwfCXC3HTPFmzo0q", "0029Vb8JDbELo4hcxcQaOG2Z"],
  ms: ["0029VbEZs2596H4b5YsIJJ0C", "0029VbDYXnD6BIEk0NCjZE3S"],
};
const trimScripts = (text) => text.replace(/<script\b[\s\S]*?<\/script>/gi, "");
function articlePath(locale, slug) {
  return `/${locale}/artigos/${slug}`;
}
async function get(path) {
  const response = await fetch(new URL(path, origin), {
    redirect: "manual",
    headers: { Cookie: "varejo_language_gate_completed=1" },
    signal: AbortSignal.timeout(40_000),
  });
  assert.equal(response.status, 200, path);
  return trimScripts(await response.text());
}
const tagLinks = (html) => [...html.matchAll(/<link\b[^>]*>/gi)].map(([tag]) => {
  return Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, key, value]) => [key.toLowerCase(), value]));
});

for (const locale of ["uk", "ms"]) {
  const { records } = JSON.parse(await readFile(new URL(`../content/insights/locales/${locale}.json`, import.meta.url), "utf8"));
  assert.equal(records.length, 5);
  const landing = await get(`/${locale}/artigos`);
  const hrefs = [...landing.matchAll(/<a\b[^>]*href="([^"]+)"/gi)].map(([, href]) => href);
  const actual = [...new Set(hrefs.filter((href) => slugs.some((slug) => href === articlePath(locale, slug))))];
  assert.deepEqual(actual, slugs.map((slug) => articlePath(locale, slug)), locale);
  for (const slug of slugs) {
    const record = records.find((row) => row.slug === slug);
    assert.equal(record?.locale, locale, slug);
    const pathname = articlePath(locale, slug);
    const page = await get(pathname);
    assert.match(page, new RegExp(`<html[^>]*lang="${locale}"[^>]*dir="ltr"`, "i"), pathname);
    const heading = page.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, "").trim();
    const escape = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;");
    assert.equal(heading, escape(record.title), pathname);
    const links = tagLinks(page);
    assert.equal(new URL(links.find(({ rel }) => rel === "canonical")?.href).pathname, pathname, pathname);
    for (const alternate of ["uk", "ms"]) {
      const link = links.find(({ rel, hreflang }) => rel === "alternate" && hreflang === alternate);
      assert.equal(new URL(link?.href).pathname, articlePath(alternate, slug), pathname);
    }
    const channels = [...page.matchAll(/href="https:\/\/whatsapp\.com\/channel\/([A-Za-z0-9]+)"/gi)].map(([, id]) => id);
    assert.deepEqual([...new Set(channels)].sort(), [...expected[locale]].sort(), pathname);
    assert.doesNotMatch(page, /href="https:\/\/(?:buy\.stripe\.com|lastlink\.com|www\.youtube\.com|www\.facebook\.com)\//i, pathname);
  }
  console.log(`${locale}: 5 cards em ordem, cinco artigos no idioma, canonical e alternates corretos, somente canais permitidos.`);
}
