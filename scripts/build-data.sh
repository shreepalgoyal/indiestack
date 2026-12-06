#!/usr/bin/env bash
# Regenerate app/data.js and catalog.csv from catalog.json.
# Usage: ./scripts/build-data.sh
set -euo pipefail
cd "$(dirname "$0")/.."

if ! command -v node >/dev/null 2>&1; then
  echo "node is required (18 or newer)." >&2
  exit 1
fi

node scripts/build-data.js
