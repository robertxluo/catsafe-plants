#!/usr/bin/env bash
set -euo pipefail

case "$1" in
  prepare) config=prepare.json ;;
  publish) config=static.json ;;
  *) exit 2 ;;
esac

cd "$WORKSPACE"
output="$(mktemp)"
message="$1 $GITHUB_SHA"
WRANGLER_OUTPUT_FILE_PATH="$output" ./node_modules/.bin/wrangler versions upload --config "$config" --message "$message"
version=$(jq -er 'select(.type == "version-upload" and .worker_name == "cat-scout") | .version_id | strings | select(length == 36)' "$output")
./node_modules/.bin/wrangler versions deploy "$version@100%" --config "$config" --message "$message" --yes
