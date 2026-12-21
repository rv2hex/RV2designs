#!/usr/bin/env bash
# Deploy to Cloudflare Workers, then notify IndexNow (Bing, Yandex, Seznam, Naver)
# with every URL in sitemap.xml.
set -euo pipefail
cd "$(dirname "$0")/.."

wrangler deploy
python3 scripts/indexnow.py
