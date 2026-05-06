#!/usr/bin/env bash
set -euo pipefail

if [ ! -f package.json ]; then
  echo "package.json not found; run this from the project root." >&2
  exit 2
fi

failures=0

run_check() {
  local label="$1"
  shift

  echo "==> ${label}"
  if "$@"; then
    echo "PASS ${label}"
  else
    echo "FAIL ${label}" >&2
    failures=1
  fi
}

run_check "lint" npm run lint --if-present
run_check "typecheck" npm run typecheck --if-present
run_check "tests" npm test -- --runInBand

if [ "$failures" -ne 0 ]; then
  echo "Quality checks failed. Fix failures before finalizing." >&2
  exit 2
fi

echo "All quality checks passed."

