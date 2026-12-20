#!/bin/bash
# Native macOS Terminal. Runs only catalog reads, rollback checks and API probes.
set -euo pipefail
cd "$(dirname "$0")/.."
set +x
export DO_NOT_TRACK=1 SUPABASE_TELEMETRY_DISABLED=1
ref=zuzwmzqtsneakxbesipr
if [[ "${1:-}" == ordinary || "${1:-}" == guest ]]; then
  # No CLI arguments, files or exported secrets. Use an existing synthetic session.
  IFS= read -r -s -p "Synthetic $1 user access token (hidden, local only): " session
  printf '\n'
  printf '%s' "$session" | node tools/q1-check.mjs --live "--session=$1"
  unset session
  exit
fi
[[ $# == 0 ]] || exit 2
npm run build
node tools/q1-check.mjs --link
supabase --version
bash tools/q-catalog.sh
printf '%s\n' 'Authorization and rate-limit transactions roll back. Confirm each hosted query in the CLI.'
unset SUPABASE_YES
supabase db query --remote="$ref" --file supabase/tests/access.sql
supabase db query --remote="$ref" --file supabase/tests/foundation.sql
node tools/q1-check.mjs --live
printf '%s\n' 'Base checks completed. Signed-in role checks are separate.'
