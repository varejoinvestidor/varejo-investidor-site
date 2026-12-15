"""Combine explicit Varejo Admin JSON exports and call a local translator for the selected target.
Usage: python3 scripts/offline-translate-bundle.py --translator /path/pt_es.py export*.json > translated.json
For other supported locales, pass --target ur|id|th|vi with a compatible translator.
No network, no auto-save and no implicit reads/writes of articles.
"""
from argparse import ArgumentParser
from pathlib import Path
import json
import subprocess
import sys

parser = ArgumentParser(description=__doc__)
parser.add_argument("--target", choices=["es", "ur", "id", "th", "vi"], default="es")
parser.add_argument("--translator", type=Path, required=True)
parser.add_argument("exports", type=Path, nargs="+")
args = parser.parse_args()
jobs, seen, flat = [], set(), []
for path in args.exports:
    bundle = json.loads(path.read_text(encoding="utf-8"))
    if bundle.get("format") != "vi-offline-translation-v1":
        parser.error(f"Formato desconhecido: {path.name}")
    for job in bundle["jobs"]:
        stamp = job["stamp"]
        if stamp["sourceLanguage"] != "pt" or stamp["draftLanguage"] != args.target:
            parser.error(f"O lote precisa ter origem em português e destino {args.target}; use um tradutor compatível.")
        if stamp["draftId"] in seen:
            parser.error(f"Rascunho repetido: {stamp['draftId']}")
        seen.add(stamp["draftId"])
        j = len(jobs)
        jobs.append({"stamp": stamp, "nodes": []})
        for n in job["nodes"]:
            flat.append((j, n))
if not 1 <= len(jobs) <= 100:
    parser.error("Um lote deve ter de 1 a 100 rascunhos.")
result = subprocess.run([sys.executable, str(args.translator)], check=True, capture_output=True, text=True,
                        input=json.dumps([{"id": i, "text": n["text"]} for i, (_, n) in enumerate(flat)]))
print(result.stderr, file=sys.stderr, end="")
answers = json.loads(result.stdout)
if len(answers) != len(flat) or [r["id"] for r in answers] != list(range(len(flat))):
    raise ValueError("Local translator did not return an exact one-to-one mapping.")
for (j, n), answer in zip(flat, answers):
    jobs[j]["nodes"].append({**answer, "id": n["id"], "source": n["text"]})
json.dump({"format": "vi-offline-translation-v1", "jobs": jobs}, sys.stdout, ensure_ascii=False, indent=2)
print()
