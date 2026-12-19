#!/usr/bin/env python3
"""Read-only release gate: python3 scripts/verify-public-release.py [--base-url URL]."""
import argparse
from datetime import datetime, timezone
from html.parser import HTMLParser
import json
import re
import sys
from urllib.parse import urlencode, urljoin, urlsplit
from urllib.request import Request, urlopen

DEFAULT = "https://www.varejoinvestidor.com"
ARTICLE = "/artigos/forex-ouro-e-petroleo"
LOCALES = set("pt en hi es fr ar de it ru tr id ja ko fa ur bn tl zh pl he th vi".split())


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.lang = ""
        self.alternates = {}
        self.canonical = []
        self.headings = []
        self.words = []
        self.times = []
        self.hidden = self.h1 = 0
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        a = {k: v or "" for k, v in attrs}
        if tag == "html":
            self.lang = a.get("lang", "")
        if tag == "time" and a.get("datetime"):
            self.times.append(a["datetime"])
        if tag == "link":
            rel = a.get("rel", "").split()
            if "canonical" in rel and a.get("href"):
                self.canonical.append(a["href"])
            if "alternate" in rel and a.get("href") and a.get("hreflang"):
                self.alternates.setdefault(locale(a["hreflang"]), []).append(a["href"])
        if tag in {"script", "style"}:
            self.hidden += 1
        if tag == "h1":
            self.h1 += 1
            self.headings.append("")

    def handle_endtag(self, tag):
        if tag in {"script", "style"}:
            self.hidden = max(0, self.hidden - 1)
        if tag == "h1":
            self.h1 = max(0, self.h1 - 1)

    def handle_data(self, data):
        if not self.hidden:
            self.words.append(data)
            if self.h1:
                self.headings[-1] += data

    @property
    def body(self):
        return re.sub(r"\s+", " ", " ".join(self.words))


def locale(code):
    x = code.lower().split("-")[0]
    return "tl" if x == "fil" else x


def path(url):
    return urlsplit(url).path.rstrip("/")


def require(condition, error):
    if not condition:
        raise ValueError(error)


def read(base, route):
    req = Request(base + route, headers={"User-Agent": "VarejoInvestidorReleaseSmoke/1.0"})
    with urlopen(req, timeout=10) as r:
        require(r.geturl() == base + route, "redirecionamento inesperado: " + r.geturl())
        return r.read().decode("utf-8")


def check_search(get, query):
    out = json.loads(get("/api/artigos/search?" + urlencode({"locale": "pt", "q": query})))
    slug = ARTICLE.rsplit("/", 1)[-1]
    require(any(row.get("slug") == slug for row in out["results"]), f"Artigo esperado não encontrado: {slug}")
    return f"Resultado com slug {slug}"


def article_links(p, base):
    require(LOCALES <= p.alternates.keys(),
            "Sem hreflang: " + ", ".join(sorted(LOCALES - p.alternates.keys())))
    values = {}
    for key in sorted(LOCALES):
        urls = p.alternates[key]
        require(len(urls) == 1, "hreflang duplicado: " + key)
        full = urljoin(base, urls[0])
        u = urlsplit(full)
        require(full.startswith(base + "/") or
                (u.scheme == "https" and u.netloc == urlsplit(DEFAULT).netloc),
                "hreflang fora do site: " + key)
        prefixes = ("/artigos/",) if key == "pt" else ("/tl/artigos/", "/fil/artigos/") if key == "tl" else ("/" + key + "/artigos/",)
        require(path(full).startswith(prefixes), f"hreflang {key} aponta fora do idioma esperado: {path(full)}")
        values[key] = path(full)
    require(len(set(values.values())) == len(LOCALES), "Há idiomas apontando para uma mesma URL")
    return values


def panel(p):
    t = p.body
    require("Panorama econômico" in t, "Panorama não identificado no HTML")
    if "Dados temporariamente indisponíveis" in t:
        return "FAIL", "Panorama indisponível (não substituído por zeros)"
    require("Banco Mundial" in t and "PIB nominal" in t, "Sem indicadores/fonte identificáveis")
    partial = "Cobertura parcial" in t
    delayed = "último conjunto confirmado" in t
    msg = "Cobertura parcial" if partial else "Cobertura sem aviso de parcialidade"
    if delayed:
        msg += "; último conjunto confirmado, não dado atual"
    else:
        require("Verificação diária" in t, "Sem estado de verificação identificável")
    date = next((stamp for stamp in p.times if re.match(r"^\d{4}-\d{2}-\d{2}T", stamp)), None)
    msg += "; verificação da fonte " + (date if date else "não localizada automaticamente")
    return ("WARN" if partial or delayed or not date else "PASS"), msg


def run(base, get):
    issues = []
    def report(name, action):
        try:
            outcome = action()
            status, detail = outcome if isinstance(outcome, tuple) else ("PASS", outcome)
        except (OSError, ValueError, KeyError, TypeError) as e:
            status, detail = "FAIL", str(e)
        if status == "FAIL":
            issues.append(name)
        print(f"{status:4} {name}: {detail}")

    for q in ["Forex, ouro e petróleo", "Forex, ouro e petroleo"]:
        report(f"Busca PT ({q})", lambda q=q: check_search(get, q))

    manifest = {}
    def canonical():
        p = Page(get(ARTICLE))
        require(locale(p.lang) == "pt" and len(p.canonical) == 1 and path(p.canonical[0]) == ARTICLE,
                "PT sem idioma ou canonical correto")
        require(any("forex" in title.casefold() and "petróleo" in title.casefold() for title in p.headings),
                "Título PT esperado não encontrado")
        manifest.update(article_links(p, base))
        return f"PT correto; {len(manifest)} hreflangs distintos"
    report("Artigo PT / mapa de idiomas", canonical)
    if manifest:
        for key in ("ur", "id", "th", "vi"):
            def variant(key=key):
                p = Page(get(manifest[key]))
                require(locale(p.lang) == key, f"<html lang> inesperado: {p.lang!r}")
                require(len(p.canonical) == 1 and path(p.canonical[0]) == manifest[key], "Canonical diferente da variante")
                require(article_links(p, base) == manifest, "hreflangs não recíprocos")
                require(any(title.strip() and "ouro e petróleo" not in title.casefold() for title in p.headings),
                        "H1 vazio ou ainda em português")
                return manifest[key]
            report("Artigo " + key.upper(), variant)
    report("Painel Global", lambda: panel(Page(get("/ferramentas/painel-global"))))
    return 1 if issues else 0


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--base-url", default=DEFAULT)
    base = cli.parse_args().base_url.rstrip("/")
    u = urlsplit(base)
    if u.scheme not in {"http", "https"} or not u.netloc or u.path or u.query or u.fragment or u.username or u.password:
        cli.error("informe apenas a origem, sem usuário, senha, caminho ou parâmetros")
    print("Origem:", base, "| Execução UTC:", datetime.now(timezone.utc).isoformat(timespec="seconds"))
    sys.exit(run(base, lambda route: read(base, route)))
