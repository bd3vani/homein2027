#!/usr/bin/env python3
"""Free, no-AI step: read the shared sheet and write data/queue.json, the list of work that needs Claude.

queue.json tells a scan exactly what to do, so it can stop at once when there's nothing:
- research: addresses added on the page that aren't in data/listings.json and weren't rejected.
- refresh_due: true Monday or Thursday (LA time) if not yet refreshed today, or when scan_date is 4+ days old.
Needs LISTING_SHEET_URL and LISTING_SHEET_TOKEN (repo secrets). Without them it still writes refresh_due.
"""
import json, os, re, sys, urllib.request, urllib.parse
from datetime import date, datetime, timezone
from zoneinfo import ZoneInfo

DIRS = {"n", "s", "e", "w", "north", "south", "east", "west"}
def key(a):
    t = re.sub(r"[^a-z0-9 ]", " ", a.lower()).split()
    rest = [w for w in t[1:] if w not in DIRS]
    return t[0] + "-" + (rest[0] if rest else "")

data = json.load(open("data/listings.json"))
have = {key(x["address"]) for x in data["listings"]}
have |= set(json.load(open("data/config.json")).get("ignore_keys", {}))
scan = date.fromisoformat(data["scan_date"])
today = datetime.now(ZoneInfo("America/Los_Angeles")).date()
age = (today - scan).days
# Refresh and look for new listings Monday and Thursday (Thursday catches twilight and the weekend), or when data is 4+ days old.
refresh = (today.weekday() in (0, 3) and scan < today) or age >= 4  # Mon and Thu refresh + new-listing search

sheet_ok, research, note = False, [], ""
url, tok = os.environ.get("LISTING_SHEET_URL", ""), os.environ.get("LISTING_SHEET_TOKEN", "")
if url and tok:
    try:
        with urllib.request.urlopen(url + "?" + urllib.parse.urlencode({"t": tok}), timeout=30) as r:
            j = json.load(r)
        if not j.get("ok"): raise RuntimeError(j.get("error", "sheet said not ok"))
        removed = {d.get("key") for d in j.get("removed", [])}
        for d in j.get("added", []):
            k = d.get("key")
            if k and k not in have and k not in removed:
                research.append({k2: d.get(k2, "") for k2 in ("key", "street", "nbhd", "input", "added")})
        sheet_ok = True
    except Exception as e:
        note = f"Sheet unreadable: {str(e)[:120]}"
else:
    note = "Sheet secrets not set"

q = {
    "_note": "Written by scripts/queue.py (GitHub Action, no AI). Scans read this first and stop when there's nothing to do.",
    "generated": datetime.now(timezone.utc).isoformat(timespec="minutes"),
    "sheet_ok": sheet_ok,
    "research": sorted(research, key=lambda d: d["key"]),
    "refresh_due": refresh,
    "scan_age_days": age,
    "work": bool(research) or refresh,
}
if note: q["note"] = note
old = None
try: old = json.load(open("data/queue.json"))
except Exception: pass
same = old and {k: v for k, v in old.items() if k != "generated"} == {k: v for k, v in q.items() if k != "generated"}
if not same:
    json.dump(q, open("data/queue.json", "w"), indent=1, ensure_ascii=False)
print(json.dumps({k: q[k] for k in ("sheet_ok", "refresh_due", "scan_age_days", "work")}), len(research), "to research", "(unchanged)" if same else "")
