#!/usr/bin/env bash
# Build, serve the library zips over HTTP, sideload the consumer channel,
# and stream device logs. Requires ROKU_HOST and ROKU_PASSWORD.
set -euo pipefail
cd "$(dirname "$0")"

# accept both naming conventions (ROKU_IP/ROKU_DEVPASSWORD per ~/.zsh/exports.zsh)
ROKU_HOST="${ROKU_HOST:-${ROKU_IP:-}}"
ROKU_PASSWORD="${ROKU_PASSWORD:-${ROKU_DEVPASSWORD:-}}"
: "${ROKU_HOST:?set ROKU_HOST (or ROKU_IP) to the device IP}"
: "${ROKU_PASSWORD:?set ROKU_PASSWORD (or ROKU_DEVPASSWORD) to the dev-mode password}"
PORT="${SPIKE_PORT:-8061}"

./build.sh

echo "Serving out/ on :$PORT ..."
python3 -m http.server "$PORT" -d out >/dev/null 2>&1 &
SERVER_PID=$!
trap 'kill $SERVER_PID 2>/dev/null || true' EXIT

# delete any previous sideloaded channel, then install
curl -sS -u "rokudev:$ROKU_PASSWORD" --digest \
  -F "mysubmit=Delete" -F "archive=" \
  "http://$ROKU_HOST/plugin_install" >/dev/null || true

echo "Sideloading consumer channel to $ROKU_HOST ..."
curl -sS -u "rokudev:$ROKU_PASSWORD" --digest \
  -F "mysubmit=Install" -F "archive=@out/spike-consumer.zip" \
  "http://$ROKU_HOST/plugin_install" | grep -o "Identical to previous version\|Install Success" || true

echo ""
echo "Streaming device console (ctrl-c to stop). Look for SPIKE-RESULT lines:"
exec nc "$ROKU_HOST" 8085
