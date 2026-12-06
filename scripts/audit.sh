#!/usr/bin/env bash
# Re-audit licenses for every repo in catalog.csv.
# Usage: ./scripts/audit.sh
# Requires: curl, jq. Set GITHUB_TOKEN to lift the 60 req/hr anonymous limit.
#   GITHUB_TOKEN=ghp_xxx ./scripts/audit.sh

set -uo pipefail

CSV="$(dirname "$0")/../catalog.csv"
OUT="$(dirname "$0")/../audit-$(date +%Y-%m-%d).csv"

if ! command -v jq >/dev/null; then
  echo "jq is required. brew install jq" >&2
  exit 1
fi

AUTH=()
if [ -n "${GITHUB_TOKEN:-}" ]; then
  AUTH=(-H "Authorization: Bearer $GITHUB_TOKEN")
fi

TOTAL=$(($(grep -c "" "$CSV") - 1))
echo "Auditing $TOTAL repos from catalog.csv"

# Check the budget before starting, so a 60-repo anonymous run does not die halfway.
RL=$(curl -sS "${AUTH[@]}" -H "User-Agent: indie-stack-audit" \
  https://api.github.com/rate_limit | jq -r '.resources.core.remaining // empty')
if [ -n "$RL" ] && [ "$RL" -lt "$TOTAL" ]; then
  echo "WARNING: $RL API requests left this hour but $TOTAL repos to check." >&2
  if [ -z "${GITHUB_TOKEN:-}" ]; then
    echo "Set GITHUB_TOKEN for a full audit, or expect the run to stop partway." >&2
  fi
fi

echo "repo,license,license_name,stars,archived,last_push" > "$OUT"

# Skip the header, take column 1 (name), strip quotes.
tail -n +2 "$CSV" | cut -d',' -f1 | tr -d '"' | while read -r repo; do
  [ -z "$repo" ] && continue

  json=$(curl -sS "${AUTH[@]}" \
    -H "Accept: application/vnd.github+json" \
    -H "User-Agent: indie-stack-audit" \
    "https://api.github.com/repos/$repo")

  msg=$(echo "$json" | jq -r '.message // empty' 2>/dev/null)
  if [ -n "$msg" ]; then
    echo "$repo,ERROR:$msg,,,," >> "$OUT"
    case "$msg" in
      *"rate limit"*)
        echo "Rate limit hit after $(($(grep -c "" "$OUT") - 2)) repos. Re-run later or set GITHUB_TOKEN." >&2
        break
        ;;
    esac
    continue
  fi

  echo "$json" | jq -r \
    --arg repo "$repo" \
    '[$repo, (.license.spdx_id // "NONE"), (.license.name // ""),
      (.stargazers_count|tostring), (.archived|tostring), (.pushed_at // "")] | @csv' \
    >> "$OUT"

  # Anonymous requests are limited per hour, not per second, but a small gap
  # keeps us polite and smooths bursts when a token is set.
  sleep 0.4
done

echo "Written to $OUT"
echo
echo "Review anything that moved:"
echo "  - license changed  -> your obligations changed"
echo "  - archived: true   -> do not build a business on it"
echo "  - last_push stale  -> check it still works"
