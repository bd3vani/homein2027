# Listing check scan prompt (paste into ONE scheduled task)

Schedule: 7 AM, 11 AM, 5 PM and 9 PM Pacific (cron `CRON_TZ=America/Los_Angeles 0 7,11,17,21 * * *`). Delete the weekly scan task; this one does the Thursday refresh. Anything else is on demand.
A free GitHub Action writes `data/queue.json` 13 minutes before each run; this prompt stops at once when it's empty.

```
Listing check scan. Do only what data/queue.json lists.

1. add_repo bd3vani/homein2027 (push). Read the queue without cloning:
   gh api repos/bd3vani/homein2027/contents/data/queue.json -H "Accept: application/vnd.github.raw"
   If "work" is false, stop now. No PR, no message.
2. Clone main. Read data/config.json (areas, criteria, fixed facts, refresh fields; it wins over anything here)
   and PRD.md "Instructions for Claude" and "Data contract". Hard rules: never invent facts (unknown = "check",
   "Not checked yet"); cite only pages you opened; never commit listing-check.html, passwords or tokens.
3. If "refresh_due": for every active listing, update only config "refresh_each_scan" fields (price, status,
   price history, open houses today through +10 days, weekday evenings included). Set scan_date to today.
   Never re-research config "fixed_facts". Then search config "search_areas" for new active listings meeting config
   criteria (skip "dropped_areas" and any HOA), using config "listing_sources" in order.
4. For each item in "research" (and each new listing from step 3): open its input URL if it has one, else
   search in config "listing_sources" order (homes.com, then Redfin, Zillow, Compass, Realtor.com). Full research per PRD standing steps: filters, zip, rent comps (cf);
   reuse rent comps already in the same zip. Not found after 3 searches: add with price null and
   note "Listing link not found"; never "not for sale".
5. Ship early: after step 3's refresh and again after step 4, run python3 build.py, fix any WARN line,
   delete listing-check.html, commit only data/listings.json on branch scan-YYYY-MM-DD-HHMM, open a PR
   (gh api REST; no GraphQL). Clean data-only PRs merge and deploy themselves.
   Page won't load: retry once, then "check". Low on budget: stop, ship what's done, list what's left.
6. Message (deltas only): Fit / Needs check / Not a fit counts; new, dropped, price changes; verdicts for
   researched addresses; open houses tonight and this weekend, top 3 Fit or Exit: Yes, fixers first;
   what's left undone.
```
