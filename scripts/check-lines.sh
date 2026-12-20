#!/usr/bin/env bash
set -euo pipefail

MAX_LINES=200
FAIL=0

while IFS= read -r -d '' file; do
  lines=$(wc -l < "$file")
  if [ "$lines" -gt "$MAX_LINES" ]; then
    echo "FAIL: $file has $lines lines (limit $MAX_LINES)"
    FAIL=1
  fi
done < <(find . \
  -path '*/node_modules' -prune -o \
  -path '*/.next' -prune -o \
  -path '*/dist' -prune -o \
  -path '*/.git' -prune -o \
  -path '*/coverage' -prune -o \
  -path '*/playwright-report' -prune -o \
  -path '*/test-results' -prune -o \
  -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.js' -o -name '*.jsx' -o -name '*.mjs' -o -name '*.cjs' -o -name '*.prisma' -o -name '*.css' -o -name '*.json' -o -name '*.yml' -o -name '*.yaml' \) \
  ! -name 'package-lock.json' ! -name 'pnpm-lock.yaml' -print0)

if [ "$FAIL" -eq 0 ]; then
  echo "OK: All checked files are <= $MAX_LINES lines."
fi
exit "$FAIL"
