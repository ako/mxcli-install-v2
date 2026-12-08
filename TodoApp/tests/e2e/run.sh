#!/bin/sh
# Runs the browser test against the app started by `./mxcli run --local --detach -p TodoApp.mpr`.
# For a local run only: it sets a random MxAdmin password through the runtime's admin API
# (port and admin password from .mxcli/run-local.json), and passes it to the test.
# The password lives only in this process and in the local database.
set -eu
cd "$(dirname "$0")/../.."
[ -f .mxcli/run-local.json ] || { echo "Start the app first: ./mxcli run --local --detach -p TodoApp.mpr" >&2; exit 2; }
eval "$(python3 - <<'PY'
import json, shlex
d = json.load(open('.mxcli/run-local.json'))
print('ADMIN_PORT=%s APP_PORT=%s M2EE_PASS=%s' % (d.get('adminPort', 8090), d.get('appPort', 8080), shlex.quote(d['adminPass'])))
PY
)"
# The unlicensed local runtime allows 6 sessions; start from none.
./mxcli -q run clear-sessions -p TodoApp.mpr >/dev/null
ADMIN_PASSWORD="E2e-$(openssl rand -hex 8)-A1"
AUTH=$(printf %s "$M2EE_PASS" | base64)
BODY=$(printf '{"action":"create_admin_user","params":{"password":"%s"}}' "$ADMIN_PASSWORD")
curl -fsS -X POST "http://127.0.0.1:$ADMIN_PORT/" -H "Content-Type: application/json" \
  -H "X-M2EE-Authentication: $AUTH" -d "$BODY" | grep -q '"result":0' \
  || { echo "Could not set the MxAdmin password through the admin API" >&2; exit 2; }
APP_URL="http://127.0.0.1:$APP_PORT" ADMIN_PASSWORD="$ADMIN_PASSWORD" exec node tests/e2e/todo.e2e.js
