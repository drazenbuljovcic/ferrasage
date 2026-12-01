# Planar transformer baseline — 2026-12-01

Property: `sc-domain:ferrasage.com` · Search type: Web · Data via gscServer MCP (service account, siteFullUser)

## Answer
Google has shown ferrasage.com for **zero** searches containing "planar" or "transformer" in the last 90 days. The site ranks only for its brand name.

## Facts (from tools)

| Check | Result | Tool |
|---|---|---|
| Queries containing "planar", 2026-08-31 → 2026-11-28 | no rows | `get_advanced_search_analytics` |
| Queries containing "transformer", same range | no rows | `get_advanced_search_analytics` |
| Site totals, 2026-09-02 → 2026-12-01 | 30 clicks · 239 impressions · CTR 12.6% · avg position 8.9 | `get_performance_overview` |
| Pages with impressions | `https://ferrasage.com/` 28 clicks / 235 impr; `https://www.ferrasage.com/` 0 / 2 | `get_advanced_search_analytics` (page) |
| `https://ferrasage.com/` | Submitted and indexed, last crawled 2026-11-23 | `batch_url_inspection` |
| `https://www.ferrasage.com/` | Alternate page with proper canonical tag | `batch_url_inspection` |
| `/daliborbuljovcic` (apex and www) | URL is unknown to Google, never crawled | `batch_url_inspection` |
| Sitemap `https://ferrasage.com/sitemap.xml` | last submitted 2026-02-01, last downloaded 2026-02-12, 1 URL, 0 errors | `list_sitemaps_enhanced` |

Top queries (90 days) are all brand misspellings with <15 impressions each ("ferras" 12 impr, pos 46.2), so they're noise. Query totals are lower than site totals because Google anonymizes some queries.

## Issues found
1. **Apex → www redirect is a temporary 307.** `curl -I https://ferrasage.com/...` returns `307 → https://www.ferrasage.com/...`. But `index.html` canonical, `og:url` and the sitemap all use the apex. Fix it in Vercel → Project → Settings → Domains: make `ferrasage.com` the primary domain and have `www` redirect to it (308).
2. **The sitemap is stale in GSC.** Google has the February version with 1 URL. It needs a resubmit (the automatic resubmit was blocked by the permission classifier).
3. **The founder page inherits the home canonical.** `index.html` sets `<link rel="canonical" href="https://ferrasage.com/">` and `src/pages/FounderPage.jsx` doesn't override it, so Google is told `/daliborbuljovcic` is a copy of the home page.
4. **There's no indexable product text.** `src/components/Product.jsx` has only the heading "Planar Transformer with External Leakage Inductance" and one image. Google has nothing to rank for "planar transformer".

## Next check
Ask Claude "check planar ranking" (workflow in `.claude/skills/gsc-seo/SKILL.md`). Compare against this file.
