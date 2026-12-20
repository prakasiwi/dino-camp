#!/bin/bash
# Catalog metadata only. Avoid printing a single terminal-wide JSON column.
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
mkdir -p .q2-evidence
report=$(mktemp .q2-evidence/catalog.XXXXXXXX)
supabase db query --remote=zuzwmzqtsneakxbesipr --read-only \
  --file supabase/tests/inspect.sql --output-format json > "$report"
[[ -s "$report" ]] || { echo 'Missing catalog output' >&2; exit 1; }
printf 'Read-only catalog saved locally in %s\n' "$report"
