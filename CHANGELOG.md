# Changelog

Newest first. Full history is in PRD.md under "Version history".

## 8.19.2 (Dec 3, 2026)
- Queue runs about 45 min before each scan (6:17 AM, 10:17 AM, 4:17 PM, 8:17 PM Pacific), up from 13 min, since GitHub runs scheduled jobs late.
- Refresh and new-listing search run Monday and Thursday, not just Thursday.
- 805 Crest no longer re-queued.

## 8.19.1 (Nov 29, 2026)
- Grocery limit raised to a 1.2-mile walk.
- 8 listings over 1.2 miles dropped.

## 8.19.0 (Nov 28, 2026)
- Grocery is a filter again: full grocery within a 1-mile walk, from OpenStreetMap, looked up once per listing and kept in `data/grocery.json`.
- The Google Maps grocery link stays in each drawer for a quick check.

## 8.18.0 (Nov 28, 2026)
- Removed the suggested value: fair value, break-even, ceiling, offer range and verdict box. Sold comps are no longer gathered.
- Grocery is no longer a filter or researched; each listing links to a Google Maps grocery search.

## 8.17.0 (Nov 28, 2026)
- Free GitHub Action writes `data/queue.json` before each scan (7 AM, 11 AM, 5 PM, 9 PM Pacific): addresses to research and whether a refresh is due.
- One lean scan prompt (`docs/scan-prompt.md`) reads the queue and stops at once when there is nothing to do.

## 8.16.1 (Nov 28, 2026)
- Pages deploys straight from the build: one deploy per change, no index.html commits.
- Scan pull requests that change only `data/listings.json` and build cleanly merge and deploy themselves.

## 8.16.0 (Nov 28, 2026)
- New Pipeline view: Offer (3 stars), Shortlist (2), Considering (1), Not rated yet.
- `data/config.json` is the single source for search areas and criteria; scans read it.
- Geocoder tries the zip first and rejects matches in another zip (fixed 2265 23rd St, which had matched a street in 90007).

## 8.15.0 (Nov 28, 2026)
- Open house view is by day: "Saturday open houses", then neighborhood, then time.
- Each day has a route through Fit homes from 90039, starting at the first open window, 20 min per house, with homes that can't fit named.
- Map buttons open Google Maps directions; at most 3 stops between start and end per link (mobile limit), longer days split into parts.
- Coordinates from the US Census geocoder at build, cached in `data/geo.json`.

## 8.14.0 (Nov 28, 2026)
- Best path per listing computed at build; the browser recomputes only after an assumption changes.
- Sheet polling only while the tab is visible: 30 s after a change, backing off to 5 min; checks a revision number before downloading.
- Scans research fixed facts once and refresh only price, status, price history and open houses.

## 8.13.1 (Nov 27, 2026)
- Columns: Next open house, Price, Listing (street, zip, stars), Basics, Exit, Best vs market.
- Financing assumptions menu right-aligned. New `zip` field.

## 8.13.0 (Nov 27, 2026)
- Two top-level views, All listings and Open house; filter chips under All listings.

## 8.12.2 (Nov 27, 2026)
- Sherman Oaks, Van Nuys and Cheviot Hills dropped.

## 8.12.1 (Nov 27, 2026)
- The page never auto-scrolls.

## 8.12.0 (Nov 27, 2026)
- Sold comps for every active listing (24-month window).
