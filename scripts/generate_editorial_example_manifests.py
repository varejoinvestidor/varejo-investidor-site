"""Generate reviewable exact anchor and decorative candidate allowlists from public article snapshots."""
import argparse
import hashlib
from collections import Counter
from itertools import combinations
import json
from pathlib import Path
import re
import unicodedata

SPECIAL = {
    "a-arquitetura-de-um-multi-family-office",
    "ichimoku-o-mercado-nao-e-uma-colecao-de-sinais-e-um-sistema-de-relacoes",
}
BNB = "bnb-a-criptomoeda-que-transformou-o-ecossistema-binance-em-um-dos-maiores-ativos-do-mercado-digital"
STOP = {"como", "para", "pela", "qual", "quais", "quando", "seus", "suas", "mais", "menos", "entre",
        "sobre", "sem", "ainda", "mesma", "mesmo", "isso", "ache", "neste", "esse", "essa", "numa", "cada",
        "depois", "exemplo", "caso", "pode", "considerar", "escolha", "decide", "algo", "nenhum", "todos"}
def text(block):
    return unicodedata.normalize("NFC", " ".join("".join(run["text"] for run in block.get("runs", [])).split()))
def keywords(value):
    nfd = unicodedata.normalize("NFKD", value.lower())
    ascii_value = "".join(c for c in nfd if not unicodedata.combining(c))
    return {s.rstrip("s") for s in re.findall(r"[a-z]{4,}", ascii_value) if s not in STOP}

def plan(article, examples):
    blocks = article["blocks"]
    raw = [(i, b["type"], text(b)) for i, b in enumerate(blocks) if b["type"] in {"heading", "paragraph"}]
    repeats = Counter((kind,body) for _,kind,body in raw)
    candidates = [(idx,kind,body) for idx,kind,body in raw if repeats[kind,body] == 1 and 16 <= len(body) <= 380
        and not re.match(r"^(referências|fontes|aviso legal|disclaimer|continue no canal|siga no whatsapp)\b", body, re.I)]
    if len(candidates) < 3:
        return None
    # Keep a spread through the article, preferring nearby headings and topical overlap.
    fractions = (.31,.57,.81)
    labels = [keywords(e["title"]+" "+e["prompt"]+" "+" ".join(e["metrics"])) for e in examples]
    lengths = max(1,len(blocks)-1)
    def scoring(ordinal, cand):
        i,kind,body=cand
        relevant = keywords(body).intersection(labels[ordinal])
        return (abs(i/lengths - fractions[ordinal]) + (.04 if kind=="paragraph" else 0)
            - .025 * min(4,len(relevant)) + (.18 if i <= 1 or i > lengths * .94 else 0))
    pools = [set(sorted(candidates, key=lambda c:scoring(i,c))[:12]) for i in range(3)]
    ordered = sorted(set().union(*pools))
    triplets = [combo for combo in combinations(ordered,3) if all(c in pools[i] for i,c in enumerate(combo))]
    if not triplets:
        triplets = list(combinations(candidates,3)) if len(candidates)<30 else None
    if not triplets:
        return None
    selected = min(triplets,key=lambda combo:sum(scoring(i,c) for i,c in enumerate(combo)) + sum(
        max(0,.09-(right[0]-left[0])/lengths) for left,right in zip(combo,combo[1:])))
    media = sorted({b["src"] for b in blocks if b["type"]=="image" and not any(b.get(k) for k in ("alt","caption","href","title"))
        and isinstance(b.get("src"),str) and b["src"].startswith("https://") and b["src"] != article["coverImage"]})
    return {"anchors":[{"type":kind,"text":body,"edge":"before" if kind=="heading" else "after"}
                       for _,kind,body in selected],"decorative":media}

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--catalog",type=Path,required=True)
    p.add_argument("--snapshots",type=Path,required=True)
    p.add_argument("--output",type=Path,required=True)
    args=p.parse_args()
    entries=json.loads(args.catalog.read_text())["articles"]
    manifests={}
    pending={}
    for slug,item in sorted(entries.items()):
        if slug in SPECIAL:continue
        path=args.snapshots / f"{slug}.json"
        if not path.exists():
            pending[slug]="snapshot indisponível"
            continue
        article=json.loads(path.read_text()).get("article")
        if not article or article.get("slug")!=slug or article.get("language")!="pt":
            pending[slug]="publicação PT canônica não confirmada"
            continue
        guard=plan(article,item["examples"])
        if not guard:
            if not article["blocks"] and article.get("video",{}).get("provider")=="youtube":
                manifests[slug]={"position":"after-video","videoId":article["video"]["id"]}
            elif slug == BNB and [b["type"] for b in article["blocks"]] == ["heading","video"]:
                heading, video = article["blocks"]
                manifests[slug]={"position":"after-embed","videoId":video["id"],
                    "headingHash":hashlib.sha256(text(heading).encode("utf-8")).hexdigest()}
            else:
                pending[slug]="três âncoras únicas insuficientes"
        else: manifests[slug]=guard
    args.output.write_text(json.dumps(manifests,ensure_ascii=False,indent=2)+"\n")
    print(json.dumps({"enabled":len(manifests),"pending":pending,"images":sum(len(v["decorative"]) for v in manifests.values())},ensure_ascii=False,indent=2))
if __name__=="__main__":main()
