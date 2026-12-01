#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.10"
# dependencies = ["pytrends==4.9.2", "urllib3<2", "pandas<3"]
# ///
"""Small Google Trends CLI (unofficial, via pytrends).

Examples:
  uv run .claude/skills/google-trends/trends.py "planar transformer" "planar magnetics"
  uv run .claude/skills/google-trends/trends.py "planar transformer" --related
  uv run .claude/skills/google-trends/trends.py "dual active bridge" --geo DE --timeframe "today 5-y" --regions
  uv run .claude/skills/google-trends/trends.py "planar transformer" --json

Values are relative interest (0-100) within the terms/time/region of one call,
not search volume.
"""

import argparse
import json
import sys
import time
import urllib.parse
import warnings

warnings.filterwarnings("ignore", category=FutureWarning)


def explore_url(terms, timeframe, geo):
    q = {"date": timeframe, "q": ",".join(terms), "hl": "en"}
    if geo:
        q["geo"] = geo
    return "https://trends.google.com/trends/explore?" + urllib.parse.urlencode(q, safe=",", quote_via=urllib.parse.quote)


def with_retry(fn, label):
    from pytrends.exceptions import TooManyRequestsError, ResponseError

    for attempt in (1, 2):
        try:
            return fn()
        except (TooManyRequestsError, ResponseError) as e:
            if attempt == 2:
                sys.exit(f"error: Google Trends refused '{label}' twice ({e.__class__.__name__}). "
                         "Rate limited; try later or open the explore link instead.")
            print(f"[{label}] rate limited, retrying in 30s...", file=sys.stderr)
            time.sleep(30)


def main():
    p = argparse.ArgumentParser(description="Google Trends: relative interest (0-100) for up to 5 terms.")
    p.add_argument("terms", nargs="+", help="1-5 search terms")
    p.add_argument("--timeframe", default="today 12-m",
                   help='e.g. "today 12-m" (default), "today 5-y", "today 3-m", "all", "2025-01-01 2026-12-01"')
    p.add_argument("--geo", default="", help="country code, e.g. DE, US (default: worldwide)")
    p.add_argument("--related", action="store_true", help="show top and rising related queries")
    p.add_argument("--regions", action="store_true", help="show interest by country")
    p.add_argument("--json", action="store_true", help="machine-readable output")
    a = p.parse_args()

    if len(a.terms) > 5:
        p.error("Google Trends compares at most 5 terms")

    from pytrends.request import TrendReq

    t = TrendReq(hl="en-US", tz=0, timeout=(10, 30))
    with_retry(lambda: t.build_payload(a.terms, timeframe=a.timeframe, geo=a.geo), "payload")
    iot = with_retry(t.interest_over_time, "interest_over_time")

    out = {"terms": a.terms, "timeframe": a.timeframe, "geo": a.geo or "worldwide",
           "url": explore_url(a.terms, a.timeframe, a.geo), "summary": {}}

    if iot is None or iot.empty:
        out["note"] = "Not enough data for these terms/region/timeframe."
    else:
        iot = iot.drop(columns=["isPartial"], errors="ignore")
        half = len(iot) // 2
        for term in a.terms:
            s = iot[term]
            prev, last = s.iloc[:half].mean(), s.iloc[half:].mean()
            if s.max() == 0:
                trend = "no-data"
            elif s.mean() < 1:
                trend = "sparse"  # a few isolated spikes; direction is noise
            else:
                trend = "up" if last > prev * 1.1 else "down" if last < prev * 0.9 else "flat"
            out["summary"][term] = {
                "mean": round(float(s.mean()), 1),
                "peak_date": str(s.idxmax().date()) if s.max() > 0 else "-",
                "first_half_mean": round(float(prev), 1),
                "second_half_mean": round(float(last), 1),
                "trend": trend,
            }

    if a.regions:
        reg = with_retry(lambda: t.interest_by_region(resolution="COUNTRY", inc_low_vol=False), "regions")
        out["regions"] = {term: reg[term].sort_values(ascending=False).head(10).loc[lambda s: s > 0].to_dict()
                          for term in a.terms} if reg is not None and not reg.empty else {}

    if a.related:
        rq = with_retry(t.related_queries, "related_queries") or {}
        out["related"] = {}
        for term in a.terms:
            r = rq.get(term) or {}
            out["related"][term] = {
                k: (r[k].head(10).to_dict("records") if r.get(k) is not None else [])
                for k in ("top", "rising")
            }

    if a.json:
        print(json.dumps(out, indent=2, default=str))
        return

    print(f"Google Trends · {out['geo']} · {a.timeframe}  (relative interest 0-100, not volume)")
    print(out["url"])
    if out.get("note"):
        print("\n" + out["note"])
    else:
        w = max(len(x) for x in a.terms)
        print(f"\n{'term':<{w}}  mean  1st-half  2nd-half  trend    peak")
        for term, s in out["summary"].items():
            print(f"{term:<{w}}  {s['mean']:>4}  {s['first_half_mean']:>8}  {s['second_half_mean']:>8}  "
                  f"{s['trend']:<7}  {s['peak_date']}")
    for term, regs in out.get("regions", {}).items():
        print(f"\nTop countries · {term}: " + (", ".join(f"{k} {v}" for k, v in regs.items()) or "not enough data"))
    for term, r in out.get("related", {}).items():
        for kind in ("top", "rising"):
            rows = r[kind]
            print(f"\n{kind.capitalize()} related · {term}:" + ("" if rows else " none"))
            for row in rows:
                print(f"  {row['query']:<40} {row['value']}")


if __name__ == "__main__":
    main()
