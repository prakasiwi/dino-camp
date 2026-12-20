#!/bin/bash
# Run from native macOS Terminal. Neither profile deploys or migrates.
set -euo pipefail
set +x
cd "$(dirname "$0")/.."
case "${1:-local}" in
  local)
    npm run typecheck
    npm run lint
    npm test
    npm run build
    node tools/q1-check.mjs --link
    npm run test:multiplayer:local
    ;;
  live)
    npm run test:security:live
    npm run test:multiplayer:live
    ;;
  browser)
    # The journey uses synthetic credentials and a fresh in-memory server only.
    export CAMP_REHEARSAL_PASSWORD="$(node -p "require('crypto').randomBytes(24).toString('hex')")"
    node tools/rehearsal.mjs &
    pid=$!
    trap 'kill "$pid" 2>/dev/null || true' EXIT
    for i in {1..30}; do
      kill -0 "$pid"
      if curl -fsS http://127.0.0.1:5173/ >/dev/null 2>&1; then
        sleep 1
        kill -0 "$pid"
        npm run e2e
        exit
      fi
      sleep 1
    done
    echo "Rehearsal startup timed out." >&2
    exit 1
    ;;
  *) exit 2 ;;
esac
