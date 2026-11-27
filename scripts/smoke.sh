#!/usr/bin/env bash
#
# Outside-in smoke test for a running deployment (or the local stack).
#
#   ./scripts/smoke.sh                                  # localhost dev stack
#   SMOKE_BASE_URL=https://jakieszanse.pl \
#   SMOKE_API_URL=https://jakieszanse.pl/api/v1 ./scripts/smoke.sh
#
# Optional: SMOKE_EXPECT_METRICS_HIDDEN=1 also asserts that /metrics is not public
# (only true behind the production nginx; the dev proxy exposes it).
#
set -euo pipefail

BASE="${SMOKE_BASE_URL:-http://localhost:5173}"
API="${SMOKE_API_URL:-http://localhost:3000/api/v1}"
fail=0

code() { curl -s -o /dev/null -w '%{http_code}' --max-time 15 "$1" || echo "000"; }
body() { curl -s --max-time 15 "$1" || true; }

# check <name> <url> <expected-code> [expected-substring]
check() {
  local name="$1" url="$2" expected="$3" needle="${4:-}"
  local c; c="$(code "$url")"
  if [ "$c" != "$expected" ]; then
    echo "FAIL $name: HTTP $c (expected $expected) — $url"; fail=1; return
  fi
  if [ -n "$needle" ] && ! body "$url" | grep -qF "$needle"; then
    echo "FAIL $name: response missing '$needle' — $url"; fail=1; return
  fi
  echo "ok   $name"
}

echo "Smoke test: base=$BASE api=$API"
check "health"       "$API/health"              200 '"status":"ok"'
check "overview"     "$API/statistics/overview" 200 'latestGraduationYear'
check "coverage"     "$API/statistics/coverage" 200 'asOf'
check "sitemap"      "$BASE/sitemap.xml"        200 '<urlset'
check "robots"       "$BASE/robots.txt"         200 'Sitemap:'
check "homepage"     "$BASE/"                   200 'JakieSzanse'

if [ "${SMOKE_EXPECT_METRICS_HIDDEN:-0}" = "1" ]; then
  check "metrics hidden" "$BASE/api/v1/metrics" 404
fi

if [ "$fail" -ne 0 ]; then
  echo "SMOKE TEST FAILED"; exit 1
fi
echo "SMOKE TEST PASSED"
