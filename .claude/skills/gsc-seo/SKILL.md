---
name: gsc-seo
description: Pull and analyze Google Search Console data for ferrasage.com through the gscServer MCP (search performance, indexing, sitemaps, period comparisons). Use when asked about SEO, rankings, queries, impressions/clicks, indexing problems, or sitemap status for the Ferrasage site.
---

# Ferrasage Search Console harness

Property: `sc-domain:ferrasage.com` (domain property — always pass this exact string as `site_url`).
Canonical page URLs: `https://ferrasage.com/...` (use these for URL inspection).
Tools are exposed as `mcp__gscServer__<tool>`. If they are not in the tool list, load them via ToolSearch first.

## Hard rules

1. **Read-only.** Never call `manage_sitemaps` (submit/delete), property add/delete, or anything that writes unless the user explicitly asks in this turn. The server runs without `GSC_ALLOW_DESTRUCTIVE`, so writes should fail anyway; do not try to work around that.
2. **Never guess numbers.** Every figure in a report comes from a tool result in this session. If a call fails or returns empty, say so; do not fill in plausible data.
3. **Pin the property.** Do not call `list_properties` to "discover" the site except in preflight. Do not query other properties.
4. **No credentials in output.** Never print, read, or commit `client_secrets.json`, token files, or service-account JSON. They live outside the repo (`~/Documents/client_secrets.json`; token cached by the server).

## Preflight (run once per session, before any analysis)

1. `get_capabilities` — confirm tools are loaded and auth status is OK.
2. `list_properties` — confirm `sc-domain:ferrasage.com` appears. Then stop using it.
3. Branch on result:

| Symptom                              | Meaning                                   | Action                                                                                    |
| ------------------------------------ | ----------------------------------------- | ----------------------------------------------------------------------------------------- |
| Tools missing / server not connected | MCP not loaded                            | Tell user to restart Claude Code; check `claude mcp list` for `gscServer`                 |
| Credentials file not found           | `~/Documents/client_secrets.json` missing | Point user to the OAuth setup steps; stop                                                 |
| Browser login required / auth error  | No token yet or expired                   | Call `reauthenticate`, ask the user to complete the browser sign-in, then retry preflight |
| Property not in list                 | Signed into wrong Google account          | `reauthenticate` with the account that owns ferrasage.com in Search Console               |
| 403 / permission denied on query     | Account lacks access to the property      | Same as above; do not retry in a loop                                                     |
| 429 / quota                          | Rate limited                              | Wait, reduce row limits, retry once; then report                                          |

Retry any failing call **at most once**. If it fails twice, report the exact error and stop.

## Data hygiene

- **Freshness lag:** Search Console data trails ~2–3 days. End every date range at _today − 3 days_. Never include today or yesterday; partial days look like traffic drops.
- **Comparisons:** compare equal-length windows, ideally aligned by weekday (e.g. last 28 days vs. the 28 days before). Use `compare_search_periods`.
- **Small numbers:** this is a small B2B site. Treat position/CTR for queries with <10 impressions as noise; say so rather than ranking on them.
- **Row limits:** start with ≤25 rows. Paginate with `get_advanced_search_analytics` only if the user needs more.
- **Anonymized queries:** totals by query will be lower than property totals. Do not "reconcile" the gap; mention it if it matters.
- **Dimensions:** Query × page combinations are sampled. For page-level truth use `get_search_by_page_query`.
- **Position** is an average; lower is better. Do not report it as a rank.

## Workflows

**Health check (default if user says "how's SEO")**

1. `get_performance_overview` for the last 28 days (lagged).
2. `compare_search_periods` vs. the prior 28 days.
3. `get_search_analytics` top queries and top pages.
4. `list_sitemaps_enhanced` — flag errors/warnings or stale last-read dates.
5. Summarize: 3–5 findings, each with the number that supports it and one concrete next action.

**Indexing audit**

1. Build the URL list from the site itself (`src/`, `public/sitemap*.xml`, `index.html`), not from memory.
2. `batch_url_inspection` in groups of ≤10 (or `check_indexing_issues`).
3. Report only non-indexed or warned URLs with Google's stated reason (e.g. "Crawled – currently not indexed", canonical mismatch). Cross-check suspicious cases against the repo (`vercel.json` redirects, canonical tags, robots).
4. Inspection API has a daily per-property quota; do not inspect the same URLs repeatedly.

**Query/page deep-dive**
Use `get_advanced_search_analytics` with explicit filters (country, device, query contains, page equals). State the filters used in the output.

**After a site change**
Compare the 14 days after deploy vs. the 14 days before (excluding the 3-day lag). Note the deploy date and commit (`git log`) in the report. Correlation only; do not claim causation.

**Planar transformer tracking** (trigger: "check planar ranking", "how is planar transformer doing")
Goal: track whether ferrasage.com ranks for "planar transformer" (flagship product, `src/components/Product.jsx`).

1. `get_advanced_search_analytics`, last 28 days (lagged), dimensions `query,page`, filter `query contains "planar"`; repeat with `"transformer"`.
2. If rows exist, `compare_search_periods` last 28 vs. prior 28 days for those queries.
3. `batch_url_inspection` on `https://ferrasage.com/` only if the previous report flagged an indexing issue (quota).
4. Compare against the latest `Data_and_Marketing/seo-reports/*planar*` report; write a new dated `YYYY-MM-DD-planar-transformer.md` with the delta.
5. Zero rows = "no impressions yet" — report that plainly; it is the expected state until the page has product content.

## Site SEO facts (verified 2026-12-01)

- **Domain redirect:** `ferrasage.com` returns 307 → `www.ferrasage.com`, while canonical, `og:url` and sitemap use the apex. Until the Vercel primary domain is switched to the apex, expect "Alternate page with proper canonical tag" for www URLs. Re-check with `curl -sIL https://ferrasage.com/`.
- **Search-only copy lives in `index.html`:** the meta description and the Organization JSON-LD (`description` with flagship specs + `knowsAbout`). Keep specs in sync with `src/data/founder.js`.
- **No `Product` type in JSON-LD** until there is a real public price or genuine reviews: Google's Product snippets check requires `offers`, `review` or `aggregateRating` and flags it invalid otherwise (seen 2026-12-01, removed). Never invent a price or rating. Validate JSON with `python3 -c` and the [Rich Results Test](https://search.google.com/test/rich-results).
- **Never add hidden text** (CSS-hidden, off-screen, same-color) for Google. It violates Google's spam policy. Search-only text goes in meta or JSON-LD only.
- **Copy research and sources:** `Data_and_Marketing/seo-reports/2026-12-01-planar-transformer-sources.md`.
- **Sitemap submit** (`manage_sitemaps` submit) is blocked by the auto-mode classifier unless the user allows it. Otherwise ask the user to resubmit in the GSC UI.
- **Known gap:** `src/pages/FounderPage.jsx` inherits the home canonical from `index.html`.

## Output format

- Lead with the answer, then a compact table (query/page, clicks, impressions, CTR, position).
- Always print: property, date range(s) used, filters, and the tool calls the numbers came from.
- Separate **facts** (from tools) from **suggestions** (your judgment). Label each.
- Suggestions that touch the site must reference real files in this repo; propose, don't edit, unless asked.
- If the user wants to keep a report, write it to `Data_and_Marketing/seo-reports/YYYY-MM-DD-<topic>.md`. Contains no credentials, only aggregates.

## Failure honesty

If data is missing, empty, or contradictory, say exactly what you got and what you could not determine. An incomplete true report beats a complete invented one.

## Sources

- Standex planar transformers
- Himag / magnetics overview (New Electronics)
- Fraunhofer ISIT planar transformers
- TI reference design TIDUES0E
- IEEE Access: integrated leakage in DAB transformers
- Ahrefs: meta descriptions
- Shopify: writing meta descriptions
- Search Engine Journal: optimizing meta descriptions

---

https://search.google.com/search-console/performance/search-analytics?resource_id=sc-domain%3Aferrasage.com&query=*planar
