#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p dist
for skill in uxui-audit uxui-fix uxui-verify; do
  target="dist/$skill"
  mkdir -p "$target/scripts"
  cp LICENSE "$skill/SKILL.md" uxui-audit/{package*.json,sample.yaml} "$target/"
  cp -R uxui-audit/{schemas,references} "$target/"
  cp uxui-audit/scripts/{browser,core,report,run}.mjs "$target/scripts/"
  if [[ "$skill" == uxui-audit ]]; then
    cp uxui-audit/*.md "$target/"
    cp uxui-audit/scripts/capture* "$target/scripts/"
  fi
done
