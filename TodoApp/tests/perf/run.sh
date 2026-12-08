#!/bin/sh
# Measures the todo journeys and writes docs/reports/performance.{json,html}.
# Prerequisites (tests/perf/README.md): Postgres instrumented, the database seeded,
# and the app started with tracing:
#   ./mxcli run --local --detach --trace-otlp http://127.0.0.1:4318 -p TodoApp.mpr
# It restarts the app first, so the journeys start from cold caches (run 0 is the warm-up).
set -eu
cd "$(dirname "$0")/../.."
[ -f .mxcli/run-local.json ] || { echo "Start the app first (see tests/perf/README.md)" >&2; exit 2; }
./mxcli -q run restart -p TodoApp.mpr >/dev/null
./mxcli -q run wait -p TodoApp.mpr >/dev/null
eval "$(python3 - <<'PY'
import json, shlex
d = json.load(open('.mxcli/run-local.json'))
print('ADMIN_PORT=%s APP_PORT=%s M2EE_PASS=%s' % (d.get('adminPort', 8090), d.get('appPort', 8080), shlex.quote(d['adminPass'])))
PY
)"
./mxcli -q run clear-sessions -p TodoApp.mpr >/dev/null
PERF_PASSWORD="Perf-$(openssl rand -hex 8)-A1"
AUTH=$(printf %s "$M2EE_PASS" | base64)
BODY=$(printf '{"action":"create_admin_user","params":{"password":"%s"}}' "$PERF_PASSWORD")
curl -fsS -X POST "http://127.0.0.1:$ADMIN_PORT/" -H "Content-Type: application/json" \
  -H "X-M2EE-Authentication: $AUTH" -d "$BODY" | grep -q '"result":0' \
  || { echo "Could not set the MxAdmin password through the admin API" >&2; exit 2; }
export APP_URL="http://127.0.0.1:$APP_PORT" PERF_USER=MxAdmin PERF_PASSWORD
export PERF_DATABASE="${PERF_DATABASE:-1,002,024 tasks (2,015 of the measured user's), seeded $(date +%F) by tests/perf/seed.sql}"
export PERF_NOTES="${PERF_NOTES:-pg_stat_statements and auto_explain (json, analyze, buffers, 20 ms) on; restored afterwards}"
OUT="${1:-docs/reports/performance}"
./mxcli -q report performance -p TodoApp.mpr --journeys-cmd "node tests/perf/journeys.js" \
  --plans /var/log/postgresql/postgresql-16-main.log -f json -o "$OUT.json"
./mxcli -q report performance -p TodoApp.mpr --from "$OUT.json" -o "$OUT.html"
echo "Wrote $OUT.json and $OUT.html"
