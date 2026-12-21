#!/usr/bin/env python3
"""Submit every URL in sitemap.xml to IndexNow (Bing, Yandex, Seznam, Naver).

Usage (after wrangler deploy):  python3 scripts/indexnow.py
Docs: https://www.indexnow.org/documentation
"""
import json
import pathlib
import re
import sys
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
HOST = "rv2designs.rv2hex.workers.dev"
KEY = "5d6d07b3df903d828fa41d40546e9a11"
KEY_LOCATION = f"https://{HOST}/{KEY}.txt"
ENDPOINT = "https://api.indexnow.org/indexnow"

def main() -> int:
    sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
    urls = re.findall(r"<loc>([^<]+)</loc>", sitemap)
    if not urls:
        print("No <loc> URLs found in sitemap.xml", file=sys.stderr)
        return 1

    payload = {"host": HOST, "key": KEY, "keyLocation": KEY_LOCATION, "urlList": urls}
    req = urllib.request.Request(
        ENDPOINT,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json; charset=utf-8"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            print(f"IndexNow: HTTP {resp.status} — submitted {len(urls)} URL(s) for {HOST}")
            for u in urls:
                print("  -", u)
            return 0
    except urllib.error.HTTPError as err:
        print(f"IndexNow failed: HTTP {err.code} {err.read().decode('utf-8', 'replace')[:400]}", file=sys.stderr)
        return 1
    except urllib.error.URLError as err:
        print(f"IndexNow network error: {err.reason}", file=sys.stderr)
        return 1

if __name__ == "__main__":
    sys.exit(main())
