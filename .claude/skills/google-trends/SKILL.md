---
name: google-trends
description: Build Google Trends comparisons for Ferrasage keywords (planar transformer, magnetics, DAB, SiC, electrification): demand over time, regional interest, related queries. Use when asked about search demand, keyword popularity, "is anyone searching for X", which term to use in copy, or trends vs. Search Console results.
---

# Google Trends for Ferrasage

Google Trends shows **relative public search interest** (0–100, where 100 is the peak within the chosen terms, time and region). It is *not* absolute search volume and *not* Ferrasage-specific. For site performance use the `gsc-seo` skill. For absolute volume, point the user to Google Ads Keyword Planner.

## Data access (in order of preference)

1. **CLI `trends.py` (default).** It lives next to this file and uses pytrends (unofficial). uv installs its pinned dependencies on first run, which needs network. Always run it from the repo root:
   ```
   uv run .claude/skills/google-trends/trends.py "<term1>" ["<term2>" ... up to 5] [--related] [--regions] [--geo DE] [--timeframe "today 5-y"] [--json]
   ```
   - Output: mean interest, trend (`up`/`down`/`flat`, or `sparse` = mean <1 so direction is noise, or `no-data`), first-half vs. second-half means, trend (up/down/flat at ±10%), peak date, explore link.
   - `--related`: top and rising related queries. `--regions`: top 10 countries. `--json`: when you need to process the output.
   - On 429 the CLI retries once after 30s, then exits non-zero. Don't loop; fall back to explore links.
   - Always paste the explore link it prints, so the user can see the chart.
2. **Explore links (fallback).** Build URLs by hand (format below). Trends pages are JS-rendered and refuse automated fetches, so do not WebFetch them.
3. **Official Google Trends API (alpha, application-only).** Mention it only if the user wants automated tracking. They would have to apply for access themselves.

## URL format

```
https://trends.google.com/trends/explore?date=<range>&geo=<CC>&q=<term1>,<term2>,...&hl=en
```
- `q`: up to **5** comma-separated terms, spaces as `%20`.
- `date`: `today%2012-m` (12 months, default), `today%205-y`, `all`, `today%203-m`, or `2025-01-01%202026-12-01`.
- `geo`: blank = worldwide; `DE`, `US`, `CN`, `RS`, `HR`, `GB`, `JP` etc.
- `gprop=youtube` / `gprop=images` for other surfaces.
- Single-term link = best for **Related queries / topics** (bottom of the page). Use it to find wording people actually search.

## Ferrasage keyword sets

| Set | Terms (≤5 per link) | Question it answers |
|---|---|---|
| Product naming | planar transformer, planar magnetics, PCB transformer, high frequency transformer | Which name gets most demand? |
| Converter | dual active bridge, DAB converter, LLC converter, bidirectional DC DC converter | Which topology term to use in copy |
| Tech context | SiC MOSFET, GaN, 800V architecture | Market momentum around the product |
| Magnetics | leakage inductance, magnetic design, ferrite core, litz wire | Engineering vocabulary demand |
| Applications | onboard charger, EV charger, fuel cell converter, hydrogen fuel cell | Where to position the product |

Regions to compare for B2B power electronics: worldwide, `DE`, `US`, `CN`, `JP`, `RS`.

## Workflow

1. Pick the keyword set (or build one from the user's question). Max 5 terms per call.
2. Run the CLI worldwide, 12 months: `trends.py <terms>`. For momentum add `--timeframe "today 5-y"`.
3. Run the main keyword alone with `--related` to find the wording people actually search.
4. For B2B markets add `--regions`, or re-run with `--geo DE` / `US` / `CN` / `JP`.
5. Report a compact table labelled **"Trends data (relative, 0–100)"**: term, mean, trend, peak. Add related queries and the explore link(s).
6. Tie it back to the site: suggest wording for `index.html` meta/JSON-LD or `src/components/Product.jsx` only from terms that show real interest. Cross-check against GSC (`gsc-seo` → "check planar ranking"). Propose; don't edit unless asked.
7. Append notable results (date, scope, numbers) to the findings log below.

## Findings log
- 2026-12-01, 5 years, local-term check for the /de /sv /ja search heads (`seo/locales/`):
  - **DE:** Planartransformator, planar transformer and Leiterplattentransformator are all no-data or sparse. Streuinduktivität is sparse (0.7). Only the broad "Leistungselektronik" registers (47.9). There's no measurable product-term demand in either language.
  - **SE:** everything is sparse (<1). "power electronics" (7.3, up) beats "kraftelektronik" (0.2), so Swedish engineers search in English.
  - **JP:** "PCBトランス" 6.1 (up) beats 平面トランス 0.4 and プレーナトランス 0.3. "パワーエレクトロニクス" 43.6. The English "planar transformer" is no-data in JP.
  - Lesson: country-level Trends can't validate niche product terms. Compare product terms only against each other, and treat "sparse" as unknown, not as zero demand.
- 2026-12-01, worldwide, 12 months: "dual active bridge" mean 14.6 vs. "LLC converter" 45.1. DAB interest is highest in Sweden, Japan, Austria and Germany (~40).
- 2026-12-01, worldwide, 12 months: "PCB transformer" mean 42.7, "planar transformer" 17.4, "planar magnetics" 1.7. The PCB wording has ~2.5× the interest. Top related: "pcb mount transformer".

## Rules
- Interest values compare only within the same link. Never compare numbers across different links.
- Niche B2B terms often show "Not enough data" for small regions. Say so and widen the region or timeframe.
- Never present Trends figures as search volume or traffic.
