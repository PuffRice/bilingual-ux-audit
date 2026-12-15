#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
npm ci --prefix uxui-audit --ignore-scripts
bash scripts/package.sh
for d in dist/uxui-*/; do npm ci --prefix "$d" --ignore-scripts; done
(cd uxui-audit && npx playwright install chromium --only-shell)
node --test tests/checks.mjs
out=$(mktemp -d)
PACK=dist EXAMPLE="$out/example" node tests/e2e.mjs
node tests/report.mjs "$out"/example/20*
