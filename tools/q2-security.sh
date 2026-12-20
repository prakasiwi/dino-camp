#!/bin/bash
set -euo pipefail
set +x
cd "$(dirname "$0")/.."
export DO_NOT_TRACK=1 SUPABASE_TELEMETRY_DISABLED=1
ref=zuzwmzqtsneakxbesipr
[[ "$(cat supabase/.temp/project-ref)" == "$ref" ]]
case "${1:-live}" in
  inspect)
    supabase migration list --remote="$ref"
    bash tools/q-catalog.sh
    supabase db query --remote="$ref" --read-only --file supabase/tests/q2-preflight.sql
    supabase db push --remote="$ref" --dry-run
    exit ;;
  live|foundation|multiplayer|journal) ;;
  *) exit 2 ;;
esac
unset SUPABASE_YES
bash tools/q1-closure.sh
if [[ ${1:-live} != foundation ]]; then
  supabase db query --remote="$ref" --read-only --output-format text --file supabase/tests/q2.sql |
    node tools/q2-verdicts.mjs
fi
if [[ ${1:-live} == journal ]]; then
  echo "Q.4 journal. Two synthetic masters, three guests and two isolated rooms."
elif [[ ${1:-live} == multiplayer ]]; then
  echo "Profile A only. One synthetic facilitator, seven guests, one journey and two isolation rooms."
fi
printf 'Target dino-camp %s. Create and clean up synthetic Auth and test fixtures? Type TEST: ' "$ref"
read -r response
[[ "$response" == TEST ]] || exit 2
DINO_SYNTHETIC_TARGET="$ref" DINO_GATE="${1:-live}" node --experimental-websocket node_modules/vite-node/vite-node.mjs tools/q2-live.mjs
