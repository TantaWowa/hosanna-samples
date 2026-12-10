#!/usr/bin/env bash
# Read-only doctor for verify-hosanna-ui-samples.
# Exit 0 only when the checkout is worth driving.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../../.." && pwd)"
cd "$ROOT"

fail() {
  echo "doctor: FAIL: $*" >&2
  exit 1
}

ok() {
  echo "doctor: ok: $*"
}

# Node 24.17.x (engines: >=24.17.0 <25)
NODE_VER="$(node -v 2>/dev/null || true)"
[[ "$NODE_VER" == v24.17.* ]] || fail "need Node v24.17.x, got '${NODE_VER:-missing}'"
ok "node $NODE_VER"

[[ -d node_modules ]] || fail "node_modules missing; run npm ci"
[[ -x node_modules/.bin/hst ]] || fail "hst missing; run npm ci"
ok "hst present"

[[ -d hosanna-ui ]] || fail "hosanna-ui missing; run npm run sdk:use-local"
ok "hosanna-ui installed"

if [[ -z "${HSC_LICENSE_KEY:-}" ]]; then
  echo "doctor: warn: HSC_LICENSE_KEY unset (needed for fresh licensed Roku builds)" >&2
else
  ok "HSC_LICENSE_KEY set"
fi

if [[ -d node_modules/playwright ]] || command -v playwright >/dev/null 2>&1; then
  ok "playwright package present"
else
  fail "playwright missing; run npm run test:ui:install"
fi

# Chromium for harness — soft check
if npx playwright install --dry-run chromium >/dev/null 2>&1; then
  ok "playwright chromium dry-run ok"
else
  # older playwright may lack --dry-run; try listing
  if npx playwright --version >/dev/null 2>&1; then
    ok "playwright CLI reachable (ensure chromium: npm run test:ui:install)"
  else
    fail "playwright CLI broken; run npm run test:ui:install"
  fi
fi

VERIFY_URL="${VERIFY_URL:-}"
if [[ -n "$VERIFY_URL" ]]; then
  CODE="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$VERIFY_URL" || true)"
  [[ "$CODE" == "200" || "$CODE" == "404" ]] || fail "VERIFY_URL $VERIFY_URL not answering (http $CODE)"
  ok "VERIFY_URL $VERIFY_URL http $CODE"
else
  ok "skip live URL (set VERIFY_URL=http://localhost:5170 for interactive doctor)"
fi

echo "doctor: PASS"
exit 0
