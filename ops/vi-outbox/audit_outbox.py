#!/usr/bin/env python3
"""Read-only analysis of CSV exports from native n8n VI outboxes.
No network, new queue, posting, credentials, database writes or cleanup.
Emits aggregate JSON and actionable row identifiers, never raw content/URLs.
"""
import argparse
import collections
import csv
import datetime as dt
import json
import sys
from pathlib import Path

REQUIRED = {"id","kind","post_key","account","locale","state","approved",
            "attempt_id","attempted_at","post_id","permalink","verified_at",
            "due_at","expires_at"}
KINDS = {"post","reply","lane"}
KNOWN = {"available","draft","ready","verified","retained","retained_duplicate",
         "uncertain","reserved","attempting","accepted","blocked","canceled",
         "expired","failed"}

def present(value):
    return bool(str(value or "").strip()) and str(value).strip().lower() not in {"null","none"}

def instant(value):
    if not present(value):
        return None
    try:
        parsed = dt.datetime.fromisoformat(value.replace("Z", "+00:00"))
        return parsed.astimezone(dt.timezone.utc) if parsed.tzinfo else None
    except (ValueError, TypeError):
        return None

def read_csv(path):
    with Path(path).open(encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        fields = reader.fieldnames or []
        missing = REQUIRED - set(fields)
        if missing or len(fields) != len(set(fields)):
            raise ValueError("Invalid CSV schema; missing: " + ", ".join(sorted(missing)))
        rows = list(reader)
        if any(None in r or any(v is None for v in r.values()) for r in rows):
            raise ValueError("Malformed CSV row")
        return rows

def audit(rows, as_of):
    if as_of is None or as_of.tzinfo is None:
        raise ValueError("Explicit timezone-aware as_of required")
    state_counts = collections.Counter()
    locale_counts = collections.defaultdict(collections.Counter)
    by_key = collections.defaultdict(list)
    by_post = collections.defaultdict(list)
    by_link = collections.defaultdict(list)
    row_ids = collections.defaultdict(list)
    findings = []
    candidates = []
    held_accounts = set()
    def flag(row, code, severity, resolution):
        findings.append({"row_id":row.get("id"),"locale":row.get("locale"),
                         "kind":row.get("kind"),"state":row.get("state"),
                         "code":code,"severity":severity,"resolution":resolution})
    for r in rows:
        kind, state = r["kind"],r["state"]
        row_ids[r["id"]].append(r)
        state_counts[(kind,state)] += 1
        locale_counts[r["locale"]][state] += 1
        if not all(present(r.get(k)) for k in ("id","account","locale","post_key")):
            flag(r,"missing_identity","P0","hold")
        if kind not in KINDS or state not in KNOWN:
            flag(r,"unknown_kind_or_state","P0","hold")
        if present(r["post_key"]) and present(r["account"]):
            by_key[(r["account"],r["post_key"])].append(r)
        for field, group in (("post_id",by_post),("permalink",by_link)):
            if present(r[field]) and present(r["account"]):
                group[(r["account"],r[field])].append(r)
        if kind == "lane":
            if state != "available":
                flag(r,"lane_not_available","P0","inspect_owner_and_lease")
                held_accounts.add(r["account"])
            continue
        if state == "verified":
            if not all(present(r[k]) for k in ("post_id","permalink","verified_at")) or instant(r["verified_at"]) is None:
                flag(r,"incomplete_receipt","P0","reconcile_read_only")
            continue
        if state in {"uncertain","attempting","accepted"} or any(present(r[k]) for k in ("attempt_id","attempted_at","post_id","permalink","verified_at","container_id") if k in r):
            flag(r,"attempt_or_receipt_unresolved","P0","reconcile_read_only_no_retry")
            held_accounts.add(r["account"])
            continue
        if state == "ready":
            expiry,due = instant(r["expires_at"]),instant(r["due_at"])
            if expiry is None or due is None or expiry <= due:
                flag(r,"invalid_publication_window","P0","hold")
            elif expiry <= as_of:
                flag(r,"ready_expired","P1","hold_expired_no_automatic_republish")
            elif str(r["approved"]).strip().lower() not in {"true","yes","1"}:
                flag(r,"ready_not_approved","P0","hold")
            elif due <= as_of:
                candidates.append(r)
        elif state == "draft":
            flag(r,"draft_requires_approval","P2","review_editorial")
        elif state in {"retained","retained_duplicate"}:
            flag(r,"retained_do_not_send","P2","preserve")
        elif state not in {"canceled","expired"}:
            flag(r,"non_ready_state","P1","hold_and_inspect")
    duplicate_counts={}
    for label, groups in (("row_id",row_ids),("logical_key",by_key),("receipt_id",by_post),("permalink",by_link)):
        duplicated=[items for items in groups.values() if len(items)>1]
        duplicate_counts[label]={"groups":len(duplicated),"rows":sum(map(len,duplicated))}
        for items in duplicated:
            for r in items:
                flag(r,"duplicate_"+label,"P0","hold_and_reconcile")
                held_accounts.add(r["account"])
    for r in candidates:
        if r["account"] in held_accounts:
            flag(r,"account_has_unresolved_control","P0","hold_and_reconcile")
    blocked_ids = {x["row_id"] for x in findings}
    result = {
        "records":len(rows), "publication_records":sum(r["kind"] in {"post","reply"} for r in rows),
        "state_counts":[{"kind":k,"state":s,"count":n} for (k,s),n in sorted(state_counts.items())],
        "by_locale":{k:dict(sorted(v.items())) for k,v in sorted(locale_counts.items())},
        "duplicates":duplicate_counts,
        "findings":sorted(findings,key=lambda x:(x["severity"],x["code"],int(x["row_id"]) if str(x["row_id"]).isdigit() else -1)),
        "eligible_for_manual_preflight":[r["id"] for r in candidates if r["id"] not in blocked_ids],
        "automatic_dispatch_allowed":False,
        "storage_deletion_allowed":False,
        "verified_receipts_note":"Recorded receipt completeness only; no live provider verification."
    }
    return result

def main(argv=None):
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--threads",type=Path)
    p.add_argument("--facebook",type=Path)
    p.add_argument("--as-of",required=True,help="ISO 8601 with timezone")
    args=p.parse_args(argv)
    as_of=instant(args.as_of)
    if not as_of or not (args.threads or args.facebook):
        p.error("Specify timezone-aware --as-of and at least one CSV")
    report={"as_of":as_of.isoformat(),"mode":"READ_ONLY","networks":{}}
    try:
        for network in ("threads","facebook"):
            path=getattr(args,network)
            if path:
                report["networks"][network]=audit(read_csv(path),as_of)
    except (OSError,ValueError,csv.Error) as exc:
        print(f"Audit failed: {exc}",file=sys.stderr)
        return 2
    print(json.dumps(report,ensure_ascii=False,indent=2))
    return 0
if __name__ == "__main__":
    sys.exit(main())
